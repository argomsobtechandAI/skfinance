import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  TextInput,
  ScrollView,
  Image,
  Alert,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView,
  Animated,
  PermissionsAndroid,
} from 'react-native';
import GetLocation from 'react-native-get-location';
import { promptForEnableLocationIfNeeded } from 'react-native-android-location-enabler';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import COLORS from '../constants/colors';
import { useNavigation } from '@react-navigation/native';
import { useAuth } from '../constants/AuthContext';
import { register, verifyOtp, createProfile, partnerRegister, createPartnerProfile, getProfile, updatePartnerStatus, resetPartnerRegistration } from '../api/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FONTS } from '../constants/fonts';
import EliteModal from '../components/EliteModal';
import { validateDocument } from '../utils/documentValidator';

const FIELD_HEIGHT = 54;

const REGISTER_CONFIG = {
  CUSTOMER: {
    color: COLORS.primary,
    handshake: 'RETAIL HANDSHAKE',
  },
  PARTNER: {
    color: '#22C55E',
    handshake: 'ENTERPRISE NODE',
  }
};

const CustomCheckbox = ({ value, onValueChange, color }) => (
  <TouchableOpacity
    style={{ width: 22, height: 22, borderWidth: 1.5, borderColor: value ? color : '#CBD5E1', borderRadius: 6, backgroundColor: value ? color : '#FFF', justifyContent: 'center', alignItems: 'center' }}
    onPress={() => onValueChange(!value)}
  >
    {value && <Text style={{ color: '#FFF', fontSize: 14, fontWeight: 'bold', marginTop: -2 }}>✓</Text>}
  </TouchableOpacity>
);

const Register = () => {
  const { login } = useAuth();
  const navigation = useNavigation();

  const [step, setStep] = useState(1);
  const [userType, setUserType] = useState('');
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState('');

  const getReverseGeocode = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`,
        {
          headers: {
            'User-Agent': 'ShreejiFinanceApp/1.0',
          },
        }
      );
      const data = await response.json();
      return data.display_name || null;
    } catch (error) {
      console.log('Reverse Geocoding Error:', error);
      return null;
    }
  };

  // Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [modalConfig, setModalConfig] = useState({ title: '', message: '', type: 'success', onConfirm: null });

  const showModal = (title, message, type = 'success', onConfirm = null) => {
    setModalConfig({ title, message, type, onConfirm });
    setModalVisible(true);
  };

  const showErrorAlert = (err, defaultMsg = 'An error occurred') => {
    let errMsg = defaultMsg;
    if (err?.error) {
      if (typeof err.error === 'string') {
        errMsg = err.error;
      } else if (typeof err.error === 'object') {
        errMsg = Object.values(err.error).flat().join('\n');
      }
    } else if (err?.message) {
      errMsg = typeof err.message === 'string' ? err.message : JSON.stringify(err.message);
    } else if (typeof err === 'string') {
      errMsg = err;
    }
    Alert.alert('Error', errMsg);
  };

  const [showNotification, setShowNotification] = useState(false);
  const [notificationData, setNotificationData] = useState({ otp: '' });
  const slideAnim = React.useRef(new Animated.Value(-100)).current;

  React.useEffect(() => {
    if (showNotification) {
      Animated.spring(slideAnim, {
        toValue: 20,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }).start();

      const timer = setTimeout(() => {
        closeNotification();
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [showNotification]);

  const closeNotification = () => {
    Animated.timing(slideAnim, {
      toValue: -150,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setShowNotification(false));
  };

  const [scanning, setScanning] = useState(false);

  const currentConfig = userType ? REGISTER_CONFIG[userType] : null;

  // Separate form data
  const [customerForm, setCustomerForm] = useState({
    name: '',
    email: '',
    phone: '',
    type: 'CUSTOMER',
    agreedTerms: false,
  });

  const [partnerForm, setPartnerForm] = useState({
    name: '',
    phone: '',
    businessName: '',
    referralCode: '',
    agreedTerms: false,

    // Docs
    panIdentity: null,
    aadhaarFront: null,
    aadhaarBack: null,
    liveHandshake: null,
    businessIdentity: null,
    bankingProof: null,

    // Settlement
    accountHolder: '',
    accountNumber: '',
    ifscCode: '',
    bankName: '',

    // Trust Network
    ref1Name: '',
    ref1Phone: '',
    ref2Name: '',
    ref2Phone: '',

    // Location
    location: null,
    address: '',
  });

  const handleBackToStart = async () => {
    setLoading(true);
    try {
      if (userType === 'PARTNER' && step >= 3) {
        await resetPartnerRegistration();
      }
    } catch (e) {
      console.log('Reset registration failed (expected if not authed):', e);
    } finally {
      // Clear Partner Form Completely
      setPartnerForm({
        name: '', phone: '', businessName: '', referralCode: '', agreedTerms: false,
        panIdentity: null, aadhaarFront: null, aadhaarBack: null, liveHandshake: null,
        businessIdentity: null, bankingProof: null, accountHolder: '', accountNumber: '',
        ifscCode: '', bankName: '', ref1Name: '', ref1Phone: '', ref2Name: '', ref2Phone: '',
        location: null, address: '',
      });
      // Clear Customer Form
      setCustomerForm({ name: '', email: '', phone: '', type: 'CUSTOMER', agreedTerms: false });
      setOtp('');
      setStep(1);
      setUserType('');
      setLoading(false);
    }
  };

  const handleNext = async () => {
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      if (userType === 'CUSTOMER') {
        if (!validateCustomerForm()) return;
        setLoading(true);
        try {
          const payload = {
            phone: customerForm.phone,
            name: customerForm.name,
            email: customerForm.email,
            role: 'CUSTOMER'
          };
          const response = await register(payload);
          setLoading(false);
          setStep(3); // Go to OTP
          if (response.otp_simulated) {
            setNotificationData({ otp: String(response.otp_simulated) });
            setShowNotification(true);
          }
        } catch (error) {
          setLoading(false);
          showErrorAlert(error, 'Registration failed');
        }
      } else {
        if (!validatePartnerStep2()) return;
        setLoading(true);
        try {
          const response = await partnerRegister(partnerForm.phone);
          setLoading(false);
          setStep(3); // Go to OTP
          if (response.otp_simulated) {
            setNotificationData({ otp: String(response.otp_simulated) });
            setShowNotification(true);
          }
        } catch (error) {
          setLoading(false);
          showErrorAlert(error, 'Registration failed');
        }
      }
    }
  };

  const handleOtpVerify = async () => {
    if (otp.length !== 6) { Alert.alert('Error', 'Enter 6-digit OTP'); return; }
    setLoading(true);
    try {
      const phone = userType === 'CUSTOMER' ? customerForm.phone : partnerForm.phone;
      const response = await verifyOtp(phone, otp);

      if (response.session?.access_token) {
        await AsyncStorage.setItem('access_token', String(response.session.access_token));
      }
      if (response.user_id) {
        await AsyncStorage.setItem('user_id', String(response.user_id));
      }

      setLoading(false);
      if (userType === 'CUSTOMER') {
        const profilePayload = {
          full_name: customerForm.name,
          email: customerForm.email,
          role: 'CUSTOMER',
        };
        await createProfile(profilePayload);
        Alert.alert('Success', 'Customer Registration Complete!', [
          {
            text: 'OK',
            onPress: async () => {
              await login(
                String(response.session?.access_token),
                String(response.user_id),
                'CUSTOMER'
              );
            }
          }
        ]);
      } else {
        setStep(4); // Move to Location Access
      }
    } catch (error) {
      setLoading(false);
      showErrorAlert(error, 'Verification failed');
    }
  };

  const handleLocationAccess = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        ]);
        const hasPermission = granted['android.permission.ACCESS_FINE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED ||
          granted['android.permission.ACCESS_COARSE_LOCATION'] === PermissionsAndroid.RESULTS.GRANTED;

        if (hasPermission) {
          try {
            await promptForEnableLocationIfNeeded({
              interval: 10000,
              fastInterval: 5000,
            });
          } catch (err) {
            console.log("GPS Enable Prompt Error/Cancel:", err);
          }

          const fetchLocation = (highAccuracy) => {
            return GetLocation.getCurrentPosition({
              enableHighAccuracy: highAccuracy,
              timeout: 30000,
            });
          };

          fetchLocation(true)
            .catch(() => fetchLocation(false)) // Fallback to lower accuracy if GPS fails
            .then(async (location) => {
              console.log('Location Fetched:', location);
              setLoading(true);

              // Get Real Address Name
              const realAddress = await getReverseGeocode(location.latitude, location.longitude);
              const addressString = realAddress || `Lat: ${location.latitude.toFixed(4)}, Long: ${location.longitude.toFixed(4)}`;

              setPartnerForm(prev => ({
                ...prev,
                location: location,
                address: addressString
              }));

              setLoading(false);
              setStep(5);
            })
            .catch(error => {
              console.error('Location Fetch Final Error:', error);
              Alert.alert('Location Error', 'Unable to fetch your location securely. Please ensure GPS is enabled and try again.');
            });
        } else {
          Alert.alert('Location Denied', 'Please enable location permissions in settings.');
        }
      } else {
        GetLocation.getCurrentPosition({
          enableHighAccuracy: true,
          timeout: 60000,
        })
          .then(async (location) => {
            setLoading(true);
            const realAddress = await getReverseGeocode(location.latitude, location.longitude);
            const addressString = realAddress || `Lat: ${location.latitude.toFixed(4)}, Long: ${location.longitude.toFixed(4)}`;

            setPartnerForm(prev => ({
              ...prev,
              location: location,
              address: addressString
            }));

            setLoading(false);
            setStep(5);
          })
          .catch(error => {
            Alert.alert('Location Error', 'Unable to fetch your location securely.');
          });
      }
    } catch (err) {
      console.warn(err);
    }
  };

  const handleRefreshStatus = async () => {
    setLoading(true);
    try {
      const response = await getProfile();
      setLoading(false);
      console.log('[FrontEnd] Refresh Status Response:', response.profile?.status);

      if (response.profile?.status === 'APPROVED') {
        const token = await AsyncStorage.getItem('access_token');
        const userId = await AsyncStorage.getItem('user_id');

        showModal(
          'Verification Successful',
          'Congratulations! Your partner account has been approved. Welcome to the network.',
          'success',
          async () => {
            setModalVisible(false);
            if (token && userId) {
              await login(token, userId, 'PARTNER');
            } else {
              navigation.navigate('Login');
            }
          }
        );
      } else if (response.profile?.status === 'REJECTED') {
        showModal(
          'Application Rejected',
          'Your application was not approved at this time. Please contact support for details.',
          'error'
        );
      } else {
        showModal(
          'Status: Pending',
          'Your application is still under manual audit. Please check back in a few hours.',
          'pending'
        );
      }
    } catch (error) {
      setLoading(false);
      showErrorAlert(error, 'Failed to refresh status');
    }
  };

  const handleUpdateStatus = async (status) => {
    try {
      setLoading(true);
      const userId = await AsyncStorage.getItem('user_id');
      if (!userId) throw new Error('User ID not found');
      await updatePartnerStatus(userId, status);
      setLoading(false);
      showModal(
        'Admin Simulated',
        `Partner status updated to ${status}. Click REFRESH to continue.`,
        status === 'APPROVED' ? 'success' : 'error'
      );
    } catch (error) {
      setLoading(false);
      showErrorAlert(error, 'Status change failed');
    }
  };

  const handleTrustNetworkNext = () => {
    // References are optional as requested
    setStep(8); // Go to READY FOR AUDIT
  };

  const handleFinalProfileCreation = async () => {
    setLoading(true);
    try {
      const payload = new FormData();
      payload.append('full_name', partnerForm.name);
      payload.append('business_name', partnerForm.businessName);
      if (partnerForm.referralCode) payload.append('referral_code', partnerForm.referralCode);

      payload.append('bank_details', JSON.stringify({
        bank_name: partnerForm.bankName,
        account_number: partnerForm.accountNumber,
        account_holder: partnerForm.accountHolder,
        ifsc_code: partnerForm.ifscCode,
      }));

      payload.append('references', JSON.stringify({
        ref1_name: partnerForm.ref1Name,
        ref1_phone: partnerForm.ref1Phone,
        ref2_name: partnerForm.ref2Name,
        ref2_phone: partnerForm.ref2Phone,
      }));

      if (partnerForm.location) {
        payload.append('location', JSON.stringify(partnerForm.location));
      }
      payload.append('address', partnerForm.address);

      const docFields = ['panIdentity', 'aadhaarFront', 'aadhaarBack', 'liveHandshake', 'businessIdentity', 'bankingProof'];
      docFields.forEach(field => {
        if (partnerForm[field]) {
          payload.append(field, {
            uri: partnerForm[field].uri,
            type: partnerForm[field].type || 'image/jpeg',
            name: partnerForm[field].fileName || `${field}.jpg`,
          });
        }
      });

      await createPartnerProfile(payload);
      setLoading(false);
      setStep(9); // Show Verification In Progress
    } catch (error) {
      setLoading(false);
      showErrorAlert(error, 'Profile creation failed');
    }
  };

  const validateCustomerForm = () => {
    if (!customerForm.name || !customerForm.name.trim()) { Alert.alert('Error', 'Enter your name'); return false; }
    if (!customerForm.email || !customerForm.email.trim() || !customerForm.email.includes('@')) { Alert.alert('Error', 'Enter valid email'); return false; }
    if (!customerForm.phone || !customerForm.phone.trim() || customerForm.phone.length < 10) { Alert.alert('Error', 'Enter valid phone'); return false; }
    if (!customerForm.agreedTerms) { Alert.alert('Error', 'Please agree to the Privacy Policy to proceed'); return false; }
    return true;
  };

  const validatePartnerStep2 = () => {
    if (!partnerForm.name.trim()) { Alert.alert('Error', 'Enter your FULL NAME'); return false; }
    if (!partnerForm.phone.trim() || partnerForm.phone.length < 10) { Alert.alert('Error', 'Enter valid MOBILE NUMBER'); return false; }
    if (!partnerForm.businessName.trim()) { Alert.alert('Error', 'Enter BUSINESS NAME'); return false; }
    if (!partnerForm.agreedTerms) { Alert.alert('Error', 'Please agree to the Privacy Policy to proceed'); return false; }
    return true;
  };

  const processAndValidateDoc = async (asset, field) => {
    try {
      setScanning(true);
      setLoading(true);

      const result = await validateDocument(field.toLowerCase(), asset.uri);

      if (!result.valid) {
        Alert.alert('Invalid Document', result.message);
        return;
      }

      setPartnerForm(prev => ({ ...prev, [field]: asset }));
    } catch (e) {
      console.log('Doc Scan Error:', e);
      Alert.alert('Scan Error', 'Could not process the image. Please try again.');
    } finally {
      setScanning(false);
      setLoading(false);
    }
  };

  const handleImagePicker = (field) => {
    Alert.alert(
      'Upload Document',
      'Choose an option',
      [
        {
          text: 'Take Photo',
          onPress: () => {
            launchCamera({ mediaType: 'photo', cameraType: 'back', quality: 0.5 }, (response) => {
              if (response.didCancel) return;
              if (response.errorCode) {
                showErrorAlert(response.errorMessage, 'Camera Error');
                return;
              }
              if (response.assets && response.assets.length > 0) {
                processAndValidateDoc(response.assets[0], field);
              }
            });
          },
        },
        {
          text: 'Choose from Gallery',
          onPress: () => {
            launchImageLibrary({ mediaType: 'photo', quality: 0.5 }, (response) => {
              if (response.didCancel) return;
              if (response.errorCode) {
                showErrorAlert(response.errorMessage, 'Gallery Error');
                return;
              }
              if (response.assets && response.assets.length > 0) {
                processAndValidateDoc(response.assets[0], field);
              }
            });
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ]
    );
  };

  const renderDocRow = (title, subtitle, field) => {
    const isUploaded = !!partnerForm[field];
    return (
      <View style={styles.docRowCard}>
        <View style={styles.docRowIconWrap}>
          <Image source={require('../../src/assets/document.png')} style={{ width: 20, height: 20, tintColor: '#64748B' }} />
        </View>
        <View style={{ flex: 1, marginLeft: 15 }}>
          <Text style={styles.docRowTitle}>{title}</Text>
          <Text style={styles.docRowSub}>{isUploaded ? 'UPLOADED SUCCESSFULLY' : subtitle}</Text>
        </View>
        <TouchableOpacity
          style={[styles.docRowUploadBtn, isUploaded && { backgroundColor: '#22C55E', borderColor: '#22C55E' }]}
          onPress={() => handleImagePicker(field)}>
          <Text style={{ color: isUploaded ? '#FFF' : '#3B82F6', fontSize: 16, fontWeight: 'bold' }}>{isUploaded ? '✓' : '↑'}</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderNotification = () => {
    if (!showNotification) return null;

    return (
      <Animated.View
        style={[
          styles.notificationBanner,
          { transform: [{ translateY: slideAnim }] }
        ]}
      >
        <View style={styles.notificationHeader}>
          <View style={styles.notificationAppIcon}>
            <Image
              source={require('../../src/assets/security.png')}
              style={styles.notifIcon}
            />
          </View>
          <Text style={styles.notificationAppName}>MESSAGES</Text>
          <Text style={styles.notificationTime}>now</Text>
          <TouchableOpacity onPress={closeNotification} style={styles.closeNotif}>
            <Text style={styles.closeNotifText}>✕</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.notificationBody}>
          <Text style={styles.notificationTitle}>SHREEJA FINANCE</Text>
          <Text style={styles.notificationMessage}>
            Your registration OTP is <Text style={styles.otpHighlight}>{notificationData.otp}</Text>.
            Valid for 10 minutes.
          </Text>
        </View>
        <View style={styles.notifHandle} />
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <EliteModal
        visible={modalVisible}
        title={modalConfig.title}
        message={modalConfig.message}
        type={modalConfig.type}
        onConfirm={modalConfig.onConfirm}
        onClose={() => setModalVisible(false)}
      />
      {renderNotification()}
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

      {/* TOP SECTION (DARK) */}
      <SafeAreaView edges={['top']} style={styles.topSection}>
        <View style={styles.imageCointainer}>
          <Image
            source={require('../../src/assets/security.png')}
            style={[styles.logo, { tintColor: currentConfig?.color || COLORS.primary }]}
          />
        </View>
        <Text style={styles.title}>Shreeja Finance.</Text>
        <Text style={styles.subtitle}>IDENTITY HUB</Text>
      </SafeAreaView>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ flexGrow: 1 }} bounces={false} showsVerticalScrollIndicator={false}>
          <View style={styles.whiteCard}>

            {/* STEP 1: TYPE SELECTION */}
            {step === 1 && (
              <View style={{ width: '100%' }}>
                <Text style={styles.heading}>REGISTER GATEWAY</Text>
                <Text style={styles.subHeading}>SELECT IDENTITY PROTOCOL</Text>

                <TouchableOpacity
                  style={[styles.card, userType === 'CUSTOMER' && { borderColor: REGISTER_CONFIG.CUSTOMER.color, backgroundColor: '#F0F7FF' }]}
                  onPress={() => setUserType('CUSTOMER')}
                >
                  <View style={styles.logoView}>
                    <Image source={require('../../src/assets/security.png')} style={[styles.optionImage, { tintColor: REGISTER_CONFIG.CUSTOMER.color }]} />
                  </View>
                  <View style={styles.textBox}>
                    <Text style={styles.cardTitle}>CUSTOMER</Text>
                    <Text style={styles.cardSub}>{REGISTER_CONFIG.CUSTOMER.handshake}</Text>
                  </View>
                  {userType === 'CUSTOMER' && <Text style={[styles.checkmark, { color: REGISTER_CONFIG.CUSTOMER.color }]}>✓</Text>}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.card, userType === 'PARTNER' && { borderColor: REGISTER_CONFIG.PARTNER.color, backgroundColor: '#F0FFF4' }]}
                  onPress={() => setUserType('PARTNER')}
                >
                  <View style={styles.logoView}>
                    <Image source={require('../../src/assets/security.png')} style={[styles.optionImage, { tintColor: REGISTER_CONFIG.PARTNER.color }]} />
                  </View>
                  <View style={styles.textBox}>
                    <Text style={styles.cardTitle}>PARTNER</Text>
                    <Text style={styles.cardSub}>{REGISTER_CONFIG.PARTNER.handshake}</Text>
                  </View>
                  {userType === 'PARTNER' && <Text style={[styles.checkmark, { color: REGISTER_CONFIG.PARTNER.color }]}>✓</Text>}
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.actionBtn, { backgroundColor: currentConfig?.color || '#94A3B8', marginTop: 30 }]}
                  onPress={handleNext}
                  disabled={!userType}
                >
                  <Text style={styles.btnText}>PROCEED GATEWAY</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* STEP 2: BASIC INFO */}
            {step === 2 && userType === 'CUSTOMER' && (
              <View style={{ width: '100%' }}>
                <Text style={styles.heading}>CREATE ACCOUNT</Text>

                <View style={styles.inputBox}>
                  <Text style={styles.label}>FULL NAME</Text>
                  <TextInput style={styles.input} placeholder="As per PAN records" value={customerForm.name} onChangeText={t => setCustomerForm({ ...customerForm, name: t })} />
                </View>

                <View style={styles.inputBox}>
                  <Text style={styles.label}>EMAIL ADDRESS</Text>
                  <TextInput style={styles.input} placeholder="example@mail.com" value={customerForm.email} onChangeText={t => setCustomerForm({ ...customerForm, email: t })} />
                </View>

                <View style={styles.inputBox}>
                  <Text style={styles.label}>MOBILE NUMBER</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="10-digit mobile number"
                    keyboardType="number-pad"
                    value={customerForm.phone}
                    maxLength={10}
                    onChangeText={t => setCustomerForm({ ...customerForm, phone: t.replace(/[^0-9]/g, '') })}
                  />
                </View>

                <View style={styles.checkboxRow}>
                  <CustomCheckbox value={customerForm.agreedTerms} onValueChange={(val) => setCustomerForm({ ...customerForm, agreedTerms: val })} color={currentConfig.color} />
                  <Text style={styles.checkboxLabel}>
                    I agree to the <Text style={{ color: currentConfig.color }}>Privacy Policy</Text> and <Text style={{ color: currentConfig.color }}>Terms of Use</Text>.
                  </Text>
                </View>

                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.backPill} onPress={handleBackToStart}><Text style={styles.backPillText}>BACK</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: currentConfig.color }]} onPress={handleNext}><Text style={styles.btnText}>CONTINUE 〉</Text></TouchableOpacity>
                </View>
              </View>
            )}

            {step === 2 && userType === 'PARTNER' && (
              <View style={{ width: '100%' }}>
                <Text style={styles.heading}>PARTNER IDENTITY</Text>
                <Text style={styles.subHeading}>BASIC INFORMATION</Text>

                <View style={styles.inputBox}>
                  <Text style={styles.label}>FULL NAME</Text>
                  <TextInput style={styles.input} placeholder="Enter Full Name" value={partnerForm.name} onChangeText={t => setPartnerForm({ ...partnerForm, name: t })} />
                </View>

                <View style={styles.inputBox}>
                  <Text style={styles.label}>MOBILE NUMBER</Text>
                  <TextInput
                    style={[styles.input, { letterSpacing: 1 }]}
                    placeholder="10-digit number"
                    keyboardType="number-pad"
                    value={partnerForm.phone}
                    maxLength={10}
                    onChangeText={t => setPartnerForm({ ...partnerForm, phone: t.replace(/[^0-9]/g, '') })}
                  />
                </View>

                <View style={styles.inputBox}>
                  <Text style={styles.label}>BUSINESS NAME</Text>
                  <TextInput style={styles.input} placeholder="Enter Business Name" value={partnerForm.businessName} onChangeText={t => setPartnerForm({ ...partnerForm, businessName: t })} />
                </View>

                <View style={styles.inputBox}>
                  <Text style={styles.label}>REFERRAL CODE (OPTIONAL)</Text>
                  <TextInput style={[styles.input, { letterSpacing: 1 }]} placeholder="e.g. FW-BBHJ-YU" value={partnerForm.referralCode} onChangeText={t => setPartnerForm({ ...partnerForm, referralCode: t.toUpperCase() })} />
                </View>

                <View style={styles.checkboxRow}>
                  <CustomCheckbox value={partnerForm.agreedTerms} onValueChange={(val) => setPartnerForm({ ...partnerForm, agreedTerms: val })} color={currentConfig.color} />
                  <Text style={styles.checkboxLabel}>
                    I agree to the <Text style={{ color: currentConfig.color }}>Privacy Policy</Text> and <Text style={{ color: currentConfig.color }}>Terms of Use</Text>.
                  </Text>
                </View>

                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.backPill} onPress={handleBackToStart}><Text style={styles.backPillText}>BACK</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: currentConfig.color }]} onPress={handleNext}><Text style={styles.btnText}>CONTINUE 〉</Text></TouchableOpacity>
                </View>
              </View>
            )}

            {/* STEP 3: OTP VERIFICATION */}
            {step === 3 && (
              <View style={{ width: '100%', alignItems: 'center', marginTop: 10 }}>
                <Text style={styles.heading}>VERIFICATION</Text>
                <Text style={styles.subHeading}>ENTER 6-DIGIT OTP</Text>

                <TextInput style={[styles.input, { width: '100%', letterSpacing: 16, textAlign: 'center', fontSize: 24, height: 60, marginTop: 15 }]} placeholder="******" maxLength={6} keyboardType="number-pad" value={otp} onChangeText={setOtp} />

                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.backPill} onPress={handleBackToStart}><Text style={styles.backPillText}>BACK</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: currentConfig.color }]} onPress={handleOtpVerify}>
                    <Text style={styles.btnText}>VERIFY OTP</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* STEP 4: LOCATION ACCESS */}
            {step === 4 && (
              <View style={{ width: '100%', alignItems: 'center', paddingVertical: 20 }}>
                <View style={[styles.logoView, { backgroundColor: '#F0FFF4', borderColor: '#BBF7D0', padding: 25, borderRadius: 25, marginBottom: 25 }]}>
                  <Image source={require('../../src/assets/location.png')} style={{ width: 40, height: 40, tintColor: currentConfig.color }} />
                </View>

                <Text style={styles.heading}>LOCATION ACCESS</Text>
                <Text style={[styles.subHeading, { textAlign: 'center', marginTop: 10, lineHeight: 20, textTransform: 'none', fontSize: 13, color: '#475569' }]}>Partner accounts require location verification to continue.</Text>

                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.backPill} onPress={() => setStep(3)}><Text style={styles.backPillText}>BACK</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: currentConfig.color }]} onPress={handleLocationAccess}>
                    <Text style={styles.btnText}>ALLOW LOCATION</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* STEP 5: DOCUMENT VAULT (Audit Step 1) */}
            {step === 5 && (
              <View style={{ width: '100%' }}>
                <Text style={styles.heading}>AUTHORIZED SETUP</Text>
                <Text style={styles.subHeading}>AUDIT SEQUENCE • STEP 1 OF 4</Text>

                <Text style={[styles.heading, { fontSize: 15, marginTop: 5, marginBottom: 15 }]}>DOCUMENT VAULT</Text>

                {renderDocRow('PAN IDENTITY', 'INDIVIDUAL/ENTITY CARD', 'panIdentity')}
                {renderDocRow('AADHAAR (FRONT)', 'PRIMARY IDENTITY SYNC', 'aadhaarFront')}
                {renderDocRow('AADHAAR (BACK)', 'ADDRESS CONFIRMATION', 'aadhaarBack')}
                {renderDocRow('LIVE HANDSHAKE', 'CAMERA-ONLY LIVENESS', 'liveHandshake')}
                {renderDocRow('BUSINESS IDENTITY', 'REGISTRATION CERTIFICATE', 'businessIdentity')}
                {renderDocRow('BANKING PROOF', 'CANCELLED CHEQUE', 'bankingProof')}

                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.backPill} onPress={() => setStep(4)}><Text style={styles.backPillText}>BACK</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: currentConfig.color }]} onPress={() => {
                    if (!partnerForm.panIdentity || !partnerForm.aadhaarFront || !partnerForm.aadhaarBack || !partnerForm.liveHandshake || !partnerForm.businessIdentity || !partnerForm.bankingProof) {
                      Alert.alert('Error', 'Please upload all required documents.');
                      return;
                    }
                    setStep(6);
                  }}>
                    <Text style={styles.btnText}>SYNC & CONTINUE 〉</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* STEP 6: SETTLEMENT NODE (Audit Step 2) */}
            {step === 6 && (
              <View style={{ width: '100%' }}>
                <Text style={styles.heading}>AUTHORIZED SETUP</Text>
                <Text style={styles.subHeading}>AUDIT SEQUENCE • STEP 2 OF 4</Text>

                <Text style={[styles.heading, { fontSize: 16, marginTop: 5, marginBottom: 5 }]}>SETTLEMENT NODE</Text>
                <Text style={[styles.subHeading, { textTransform: 'none', marginBottom: 25 }]}>Authorize the target account for automated commission payouts.</Text>

                <View style={styles.inputBox}>
                  <Text style={styles.label}>ACCOUNT HOLDER</Text>
                  <TextInput style={styles.input} placeholder="Legal name on bank record" value={partnerForm.accountHolder} onChangeText={t => setPartnerForm({ ...partnerForm, accountHolder: t })} />
                </View>

                <View style={styles.inputBox}>
                  <Text style={styles.label}>HANDSHAKE NUMBER</Text>
                  <TextInput
                    style={[styles.input, { letterSpacing: 2 }]}
                    placeholder="Full Account Number"
                    keyboardType="number-pad"
                    value={partnerForm.accountNumber}
                    maxLength={18}
                    onChangeText={t => setPartnerForm({ ...partnerForm, accountNumber: t.replace(/[^0-9]/g, '') })}
                  />
                </View>

                <View style={{ flexDirection: 'row', gap: 15 }}>
                  <View style={[styles.inputBox, { flex: 1 }]}>
                    <Text style={styles.label}>IFSC HANDSHAKE</Text>
                    <TextInput
                      style={styles.input}
                      placeholder="HDFC0001234"
                      autoCapitalize="characters"
                      value={partnerForm.ifscCode}
                      maxLength={11}
                      onChangeText={t => setPartnerForm({ ...partnerForm, ifscCode: t.toUpperCase().replace(/[^A-Z0-9]/g, '') })}
                    />
                  </View>
                  <View style={[styles.inputBox, { flex: 1 }]}>
                    <Text style={styles.label}>INSTITUTION</Text>
                    <TextInput style={styles.input} placeholder="Bank Name" value={partnerForm.bankName} onChangeText={t => setPartnerForm({ ...partnerForm, bankName: t })} />
                  </View>
                </View>

                <View style={styles.infoBox}>
                  <View style={styles.infoIconWrap}>
                    <Image source={require('../../src/assets/security.png')} style={styles.infoIcon} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.infoTitle}>PENDING VERIFICATION</Text>
                    <Text style={styles.infoDesc}>ADMINISTRATIVE AUDIT WILL PERFORM A PENNY DROP VERIFICATION POST SUBMISSION.</Text>
                  </View>
                </View>

                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.backPill} onPress={() => setStep(5)}><Text style={styles.backPillText}>BACK</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: currentConfig.color }]} onPress={() => {
                    if (!partnerForm.accountNumber.trim() || partnerForm.accountNumber.length < 9) {
                      Alert.alert('Error', 'Please enter a valid Account Number (9-18 digits).');
                      return;
                    }
                    if (!partnerForm.ifscCode.trim() || partnerForm.ifscCode.length !== 11) {
                      Alert.alert('Error', 'Please enter a valid 11-digit IFSC Code.');
                      return;
                    }
                    setStep(7);
                  }}>
                    <Text style={styles.btnText}>SYNC & CONTINUE 〉</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* STEP 7: TRUST NETWORK (Audit Step 3) */}
            {step === 7 && (
              <View style={{ width: '100%' }}>
                <Text style={styles.heading}>AUTHORIZED SETUP</Text>
                <Text style={styles.subHeading}>AUDIT SEQUENCE • STEP 3 OF 4</Text>

                <Text style={[styles.heading, { fontSize: 16, marginTop: 5, marginBottom: 5 }]}>TRUST NETWORK</Text>
                <Text style={[styles.subHeading, { textTransform: 'none', marginBottom: 25 }]}>Provide two professional business reference nodes for verification.</Text>

                {/* Reference 1 */}
                <View style={styles.referenceCard}>
                  <Text style={styles.referenceHeader}>REFERENCE TERMINAL 1</Text>
                  <View style={styles.inputBox}>
                    <Text style={styles.label}>CONTACT PERSON NAME</Text>
                    <TextInput style={styles.input} placeholder="Enter Name" value={partnerForm.ref1Name} onChangeText={t => setPartnerForm({ ...partnerForm, ref1Name: t })} />
                  </View>
                  <View style={[styles.inputBox, { marginBottom: 0 }]}>
                    <Text style={styles.label}>10-DIGIT MOBILE NUMBER</Text>
                    <TextInput
                      style={[styles.input, { letterSpacing: 1 }]}
                      placeholder="Phone Number"
                      keyboardType="number-pad"
                      value={partnerForm.ref1Phone}
                      maxLength={10}
                      onChangeText={t => setPartnerForm({ ...partnerForm, ref1Phone: t.replace(/[^0-9]/g, '') })}
                    />
                  </View>
                </View>

                {/* Reference 2 */}
                <View style={styles.referenceCard}>
                  <Text style={styles.referenceHeader}>REFERENCE TERMINAL 2</Text>
                  <View style={styles.inputBox}>
                    <Text style={styles.label}>CONTACT PERSON NAME</Text>
                    <TextInput style={styles.input} placeholder="Enter Name" value={partnerForm.ref2Name} onChangeText={t => setPartnerForm({ ...partnerForm, ref2Name: t })} />
                  </View>
                  <View style={[styles.inputBox, { marginBottom: 0 }]}>
                    <Text style={styles.label}>10-DIGIT MOBILE NUMBER</Text>
                    <TextInput
                      style={[styles.input, { letterSpacing: 1 }]}
                      placeholder="Phone Number"
                      keyboardType="number-pad"
                      value={partnerForm.ref2Phone}
                      maxLength={10}
                      onChangeText={t => setPartnerForm({ ...partnerForm, ref2Phone: t.replace(/[^0-9]/g, '') })}
                    />
                  </View>
                </View>

                <View style={styles.btnRow}>
                  <TouchableOpacity style={styles.backPill} onPress={() => setStep(6)}><Text style={styles.backPillText}>BACK</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: currentConfig.color }]} onPress={handleTrustNetworkNext}>
                    <Text style={styles.btnText}>SYNC & CONTINUE 〉</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* STEP 8: READY FOR AUDIT (Audit Step 4) */}
            {step === 8 && (
              <View style={{ width: '100%', alignItems: 'center' }}>
                <Text style={[styles.heading, { alignSelf: 'flex-start' }]}>AUTHORIZED SETUP</Text>
                <Text style={[styles.subHeading, { alignSelf: 'flex-start', marginBottom: 30 }]}>AUDIT SEQUENCE • STEP 4 OF 4</Text>

                <View style={[styles.logoView, { backgroundColor: '#F0FFF4', borderColor: '#BBF7D0', padding: 25, borderRadius: 25, marginBottom: 25 }]}>
                  <Image source={require('../../src/assets/lock.png')} style={{ width: 35, height: 35, tintColor: currentConfig.color }} />
                </View>

                <Text style={[styles.heading, { fontSize: 22, textAlign: 'center' }]}>READY FOR AUDIT</Text>
                <Text style={[styles.subHeading, { textAlign: 'center', marginTop: 10, lineHeight: 20, fontSize: 11, color: '#475569', paddingHorizontal: 10 }]}>
                  YOUR AUTHORIZED PARTNER CREDENTIALS ARE READY FOR MANUAL UNDERWRITING BY THE SHREEJI FINANCE ADMIN NODE.
                </Text>

                <View style={styles.auditSummaryCard}>
                  <Text style={styles.auditSummaryTitle}>AUDIT NODE SUMMARY</Text>

                  <View style={styles.auditRowItem}>
                    <Text style={styles.auditRowText}>DOCUMENT VAULT</Text>
                    <Text style={[styles.auditRowIcon, { color: currentConfig.color }]}>✓</Text>
                  </View>
                  <View style={styles.auditRowItem}>
                    <Text style={styles.auditRowText}>PAYOUT NODE</Text>
                    <Text style={[styles.auditRowIcon, { color: currentConfig.color }]}>✓</Text>
                  </View>
                  <View style={styles.auditRowItem}>
                    <Text style={styles.auditRowText}>TRUST CONTACTS</Text>
                    <Text style={[styles.auditRowIcon, { color: currentConfig.color }]}>✓</Text>
                  </View>
                </View>

                <View style={[styles.btnRow, { marginTop: 40 }]}>
                  <TouchableOpacity style={styles.backPill} onPress={() => setStep(7)}><Text style={styles.backPillText}>BACK</Text></TouchableOpacity>
                  <TouchableOpacity style={[styles.actionBtn, { flex: 1, backgroundColor: currentConfig.color }]} onPress={handleFinalProfileCreation}>
                    <Text style={styles.btnText}>FINALIZE ONBOARDING 〉</Text>
                  </TouchableOpacity>
                </View>
              </View>
            )}

            {/* STEP 9: VERIFICATION IN PROGRESS */}
            {step === 9 && (
              <View style={{ width: '100%', alignItems: 'center' }}>
                <View style={[styles.logoView, { backgroundColor: '#FFFBEB', borderColor: '#FDE68A', padding: 25, borderRadius: 25, marginBottom: 25, marginTop: 20 }]}>
                  <Image source={require('../../src/assets/clock.png')} style={{ width: 40, height: 40, tintColor: '#D97706' }} />
                </View>

                <Text style={[styles.heading, { fontSize: 24, textAlign: 'center', lineHeight: 32 }]}>VERIFICATION IN PROGRESS</Text>
                <Text style={[styles.subHeading, { textAlign: 'center', marginTop: 15, lineHeight: 22, textTransform: 'uppercase', fontSize: 11, color: '#64748B' }]}>
                  ADMINISTRATIVE ACTIVATION USUALLY TAKES <Text style={{ color: '#D97706', fontFamily: FONTS.bold }}>2-4 WORKING HOURS</Text>. YOUR APPLICATION IS UNDER MANUAL AUDIT.
                </Text>

                <View style={styles.progressCard}>
                  <View style={styles.progressHeaderRow}>
                    <View style={styles.progressShieldWrap}>
                      <Image source={require('../../src/assets/security.png')} style={styles.progressShieldIcon} />
                    </View>
                    <View>
                      <Text style={styles.progressStatusTitle}>PARTNER AUDIT STATUS</Text>
                      <Text style={styles.progressStatusSub}>DOCUMENTS UPLOADED</Text>
                    </View>
                  </View>

                  <View style={{ height: 1, backgroundColor: '#F1F5F9', marginVertical: 15 }} />

                  <View style={styles.progressListItem}>
                    <Image source={require('../../src/assets/document.png')} style={styles.progressListIcon} />
                    <Text style={styles.progressListLabel}>IDENTITY VERIFICATION</Text>
                    <Text style={[styles.progressListValue, { color: '#22C55E' }]}>VERIFIED</Text>
                  </View>

                  <View style={styles.progressListItem}>
                    <Image source={require('../../src/assets/document.png')} style={styles.progressListIcon} />
                    <Text style={styles.progressListLabel}>BANKING LINKAGE</Text>
                    <Text style={[styles.progressListValue, { color: '#D97706' }]}>IN PROGRESS</Text>
                  </View>

                  <View style={styles.progressListItem}>
                    <Image source={require('../../src/assets/security.png')} style={styles.progressListIcon} />
                    <Text style={styles.progressListLabel}>REFERENCE CHECK</Text>
                    <Text style={[styles.progressListValue, { color: '#22C55E' }]}>COMPLETED</Text>
                  </View>
                </View>

                {/* INTERNAL ADMIN CONTROL (Development Only) */}
                <View style={styles.adminControlBox}>
                  <Text style={styles.adminControlLabel}>INTERNAL ADMIN CONTROL</Text>
                  <View style={{ flexDirection: 'row', gap: 12 }}>
                    <TouchableOpacity
                      style={[styles.adminActionBtn, { borderColor: '#22C55E', backgroundColor: '#F0FFF4' }]}
                      onPress={() => handleUpdateStatus('APPROVED')}
                    >
                      <Text style={[styles.adminActionText, { color: '#22C55E' }]}>APPROVE</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.adminActionBtn, { borderColor: '#EF4444', backgroundColor: '#FEF2F2' }]}
                      onPress={() => handleUpdateStatus('REJECTED')}
                    >
                      <Text style={[styles.adminActionText, { color: '#EF4444' }]}>REJECT</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                <TouchableOpacity style={styles.refreshBtn} onPress={handleRefreshStatus}>
                  <Text style={styles.refreshBtnText}>↻  REFRESH ACCOUNT STATUS</Text>
                </TouchableOpacity>

                <TouchableOpacity style={{ marginTop: 25 }} onPress={() => navigation.navigate('Login')}>
                  <Text style={{ color: '#94A3B8', fontSize: 13, fontFamily: FONTS.semiBold, letterSpacing: 1 }}>[→ EXIT IDENTITY SESSION</Text>
                </TouchableOpacity>

              </View>
            )}

            {step === 1 && (
              <TouchableOpacity style={{ marginTop: 30 }} onPress={() => navigation.navigate('Login')}>
                <Text style={styles.footerText}>Already have an account? <Text style={{ color: currentConfig?.color || COLORS.primary, fontFamily: FONTS.semiBold }}>Login here</Text></Text>
              </TouchableOpacity>
            )}

          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {
        loading && (
          <View style={styles.loader}>
            <ActivityIndicator size="large" color={currentConfig?.color || COLORS.primary} />
            {scanning && <Text style={{ marginTop: 15, color: currentConfig?.color || COLORS.primary, fontFamily: FONTS.bold, fontSize: 12 }}>AI SCANNING & VERIFYING...</Text>}
          </View>
        )
      }
    </View >
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  topSection: { paddingTop: 10, paddingBottom: 20, alignItems: 'center' },
  imageCointainer: { borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)', padding: 20, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.03)', marginBottom: 5 },
  logo: { width: 40, height: 40, resizeMode: 'contain' },
  title: { color: '#FFFFFF', fontSize: 26, marginTop: 10, fontFamily: "Poppins-SemiBold" },
  subtitle: { color: '#6B7280', fontSize: 12, letterSpacing: 4, marginBottom: 15, fontFamily: FONTS.medium, textTransform: 'uppercase' },
  whiteCard: { flex: 1, backgroundColor: '#FFFFFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, paddingHorizontal: 25, paddingTop: 40, paddingBottom: 80, alignItems: 'center' },
  heading: { color: COLORS.darkText, fontSize: 20, fontFamily: FONTS.semiBold, textTransform: 'uppercase', marginBottom: 4 },
  subHeading: { color: '#64748B', fontSize: 11, fontFamily: FONTS.semiBold, textTransform: 'uppercase', marginBottom: 25 },
  card: { flexDirection: 'row', alignItems: 'center', width: '100%', backgroundColor: '#F8FAFC', borderRadius: 25, marginVertical: 8, paddingVertical: 18, paddingHorizontal: 16, borderWidth: 1.5, borderColor: '#F1F5F9' },
  logoView: { borderRadius: 18, borderWidth: 1, borderColor: '#E2E8F0', padding: 12, backgroundColor: '#FFFFFF' },
  optionImage: { height: 28, width: 28 },
  textBox: { marginLeft: 14, flex: 1 },
  cardTitle: { color: COLORS.darkText, fontSize: 15, fontFamily: FONTS.semiBold },
  cardSub: { color: '#64748B', fontSize: 11, marginTop: 2 },
  checkmark: { fontSize: 20, fontWeight: 'bold' },
  inputBox: { width: '100%', marginBottom: 15 },
  label: { color: '#64748B', fontSize: 10, fontFamily: FONTS.semiBold, marginBottom: 8, textTransform: 'uppercase' },
  input: { height: FIELD_HEIGHT, backgroundColor: '#F8FAFC', borderRadius: 15, paddingHorizontal: 20, color: COLORS.darkText, fontFamily: FONTS.medium, borderWidth: 1, borderColor: '#F1F5F9' },
  checkboxRow: { flexDirection: 'row', alignItems: 'flex-start', width: '100%', marginTop: 5, marginBottom: 15 },
  checkboxLabel: { marginLeft: 12, fontSize: 12, color: '#64748B', fontFamily: FONTS.medium, flex: 1, marginTop: 2 },
  docRowCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', padding: 15, borderRadius: 18, marginBottom: 12, borderWidth: 1, borderColor: '#F1F5F9', width: '100%' },
  docRowIconWrap: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#E2E8F0' },
  docRowTitle: { color: '#0F172A', fontSize: 12, fontFamily: FONTS.bold, letterSpacing: 0.5 },
  docRowSub: { color: '#94A3B8', fontSize: 9, fontFamily: FONTS.semiBold, marginTop: 2 },
  docRowUploadBtn: { width: 40, height: 40, borderRadius: 12, borderWidth: 1, borderColor: '#CBD5E1', justifyContent: 'center', alignItems: 'center' },
  infoBox: { flexDirection: 'row', backgroundColor: '#F0F9FF', padding: 16, borderRadius: 18, marginTop: 10, borderWidth: 1, borderColor: '#BAE6FD', width: '100%', alignItems: 'center' },
  infoIconWrap: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  infoIcon: { width: 18, height: 18, tintColor: '#0284C7' },
  infoTitle: { color: '#0284C7', fontSize: 11, fontFamily: FONTS.bold, marginBottom: 2, letterSpacing: 0.5 },
  infoDesc: { color: '#0EA5E9', fontSize: 9, fontFamily: FONTS.semiBold, lineHeight: 14 },
  referenceCard: { width: '100%', backgroundColor: '#F8FAFC', padding: 20, borderRadius: 20, marginBottom: 20, borderWidth: 1, borderColor: '#F1F5F9' },
  referenceHeader: { color: '#3B82F6', fontSize: 12, fontFamily: FONTS.bold, letterSpacing: 1, marginBottom: 15 },
  auditSummaryCard: { width: '100%', backgroundColor: '#F8FAFC', padding: 25, borderRadius: 24, borderWidth: 1, borderColor: '#F1F5F9', marginTop: 15 },
  auditSummaryTitle: { color: '#64748B', fontSize: 11, fontFamily: FONTS.bold, letterSpacing: 1.5, marginBottom: 20 },
  auditRowItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  auditRowText: { color: '#0F172A', fontSize: 12, fontFamily: FONTS.bold, letterSpacing: 0.5 },
  auditRowIcon: { fontSize: 16, fontWeight: 'bold' },
  progressCard: { width: '100%', backgroundColor: '#F8FAFC', padding: 20, borderRadius: 24, borderWidth: 1, borderColor: '#F1F5F9', marginTop: 20 },
  progressHeaderRow: { flexDirection: 'row', alignItems: 'center' },
  progressShieldWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#E0F2FE', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  progressShieldIcon: { width: 20, height: 20, tintColor: '#0284C7' },
  progressStatusTitle: { color: '#0F172A', fontSize: 14, fontFamily: FONTS.bold, letterSpacing: 0.5 },
  progressStatusSub: { color: '#D97706', fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 0.5, marginTop: 2 },
  progressListItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  progressListIcon: { width: 16, height: 16, tintColor: '#94A3B8', marginRight: 15 },
  progressListLabel: { color: '#64748B', fontSize: 11, fontFamily: FONTS.bold, letterSpacing: 0.5, flex: 1 },
  progressListValue: { fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 0.5 },
  adminControlBox: { width: '100%', backgroundColor: '#FFFFFF', padding: 20, borderRadius: 20, borderWidth: 1, borderColor: '#E2E8F0', marginTop: 25, borderStyle: 'dashed' },
  adminControlLabel: { color: '#94A3B8', fontSize: 10, fontFamily: FONTS.bold, textAlign: 'center', marginBottom: 15 },
  adminActionBtn: { flex: 1, height: 45, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1 },
  adminActionText: { fontSize: 12, fontFamily: FONTS.bold, letterSpacing: 1 },
  refreshBtn: { width: '100%', height: 50, borderRadius: 15, borderWidth: 1.5, borderColor: '#E2E8F0', justifyContent: 'center', alignItems: 'center', marginTop: 25 },
  refreshBtnText: { color: '#3B82F6', fontSize: 12, fontFamily: FONTS.bold, letterSpacing: 1 },
  btnRow: { flexDirection: 'row', width: '100%', gap: 15, marginTop: 25 },
  actionBtn: { height: FIELD_HEIGHT, borderRadius: 20, justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOpacity: 0.1, elevation: 4 },
  btnText: { color: '#FFF', fontSize: 13, fontFamily: FONTS.bold, letterSpacing: 1 },
  backPill: { width: 80, height: FIELD_HEIGHT, borderRadius: 20, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  backPillText: { color: '#64748B', fontSize: 12, fontFamily: FONTS.bold },
  footerText: { color: '#64748B', fontSize: 13 },
  loader: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(255,255,255,0.8)', justifyContent: 'center', alignItems: 'center', zIndex: 10 },
  notificationBanner: { position: 'absolute', top: 50, left: 15, right: 15, backgroundColor: 'rgba(255, 255, 255, 0.98)', borderRadius: 24, padding: 16, zIndex: 99999, flexDirection: 'column', shadowColor: '#000', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.2, shadowRadius: 20, elevation: 20, borderWidth: 1, borderColor: 'rgba(0,0,0,0.05)' },
  notificationHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  notificationAppIcon: { width: 24, height: 24, backgroundColor: '#070B1E', borderRadius: 6, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  notifIcon: { width: 14, height: 14, tintColor: '#FFF' },
  notificationAppName: { fontSize: 12, color: '#64748B', fontFamily: FONTS.semiBold, letterSpacing: 1, flex: 1 },
  notificationTime: { fontSize: 11, color: '#94A3B8', fontFamily: FONTS.medium, marginRight: 10 },
  closeNotif: { padding: 4 },
  closeNotifText: { fontSize: 14, color: '#94A3B8' },
  notificationBody: { paddingLeft: 32 },
  notificationTitle: { fontSize: 14, fontFamily: FONTS.bold, color: '#0F172A', marginBottom: 4 },
  notificationMessage: { fontSize: 13, color: '#475569', lineHeight: 20, fontFamily: FONTS.medium },
  otpHighlight: { color: COLORS.primary, fontFamily: FONTS.bold, fontSize: 15 },
  notifHandle: { width: 40, height: 4, backgroundColor: '#E2E8F0', borderRadius: 2, alignSelf: 'center', marginTop: 12 },
});
export default Register;
