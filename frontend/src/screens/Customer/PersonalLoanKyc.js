import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  Platform,
  PermissionsAndroid,
  TextInput,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { submitPersonalLoan } from '../../api/loan';
import { getProfile } from '../../api/auth';
import { FONTS } from '../../constants/fonts';
import { validateDocument } from '../../utils/documentValidator';

const { width, height } = Dimensions.get('window');

const DOCS = [
  { key: 'pan', title: 'PAN NODE', subtitle: 'Biometric & Tax Identity', icon: require('../../assets/security.png') },
  { key: 'aadhaarFront', title: 'AADHAAR NODE', subtitle: 'Resident Presence Proof', icon: require('../../assets/person.png') },
  { key: 'aadhaarBack', title: 'AADHAAR BACK', subtitle: 'Geospatial Address Proof', icon: require('../../assets/location.png') },
  { key: 'bank', title: 'BANK NODE', subtitle: 'Financial Liquidity History', icon: require('../../assets/card.png') },
  { key: 'selfie', title: 'LIVE SELFIE', subtitle: 'Real-time Liveness Check', icon: require('../../assets/camera.png') },
];

export default function PersonalLoanKyc({ navigation, route }) {
  const { applicationData } = route.params || {};
  const [completed, setCompleted] = useState({});
  const [loading, setLoading] = useState(false);
  const [panNumber, setPanNumber] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [scanningKey, setScanningKey] = useState(null);

  const requestCameraPermission = async () => {
    if (Platform.OS !== 'android') return true;
    try {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.CAMERA,
        {
          title: "Camera Permission",
          message: "App needs access to your camera to take photos.",
          buttonPositive: "OK"
        }
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    } catch (err) {
      return false;
    }
  };

  const processAndValidate = async (key, asset) => {
    setScanningKey(key);
    try {
      const result = await validateDocument(key, asset.uri);

      if (!result.valid) {
        setScanningKey(null);
        Alert.alert('Invalid Document', result.message);
        return;
      }

      // Document is valid, save it
      setCompleted(prev => ({ ...prev, [key]: asset }));

      // Auto-fill PAN / Aadhaar numbers from OCR
      if (result.panNumber) {
        setPanNumber(result.panNumber);
      }
      if (result.aadhaarNumber) {
        setAadhaarNumber(result.aadhaarNumber);
      }
    } catch (error) {
      console.log('Validation Error:', error);
      Alert.alert('Scan Error', 'Could not validate the document. Please try again with a clearer image.');
    } finally {
      setScanningKey(null);
    }
  };

  const pickDocument = async (key) => {
    const options = { mediaType: 'photo', quality: 0.7 };
    Alert.alert('Establish Identity', 'Select Capture Source', [
      {
        text: 'Live Camera',
        onPress: async () => {
          if (await requestCameraPermission()) {
            launchCamera({ ...options, cameraType: key === 'selfie' ? 'front' : 'back' }, (response) => {
              if (response.didCancel) return;
              if (response.errorCode) {
                Alert.alert('Camera Error', response.errorMessage || response.errorCode);
                return;
              }
              if (response.assets && response.assets.length > 0) {
                processAndValidate(key, response.assets[0]);
              }
            });
          }
        }
      },
      {
        text: 'Local Storage',
        onPress: () => {
          launchImageLibrary(options, (response) => {
            if (response.didCancel) return;
            if (response.errorCode) {
              Alert.alert('Gallery Error', response.errorMessage || response.errorCode);
              return;
            }
            if (response.assets && response.assets.length > 0) {
              processAndValidate(key, response.assets[0]);
            }
          });
        }
      },
      { text: 'Cancel', style: 'cancel' }
    ]);
  };

  const progress = (Object.keys(completed).length / DOCS.length) * 100;

  const handleSubmit = async () => {
    if (panNumber.length !== 10) {
      Alert.alert('Validation Error', 'Please enter a valid 10-character PAN number.');
      return;
    }
    if (aadhaarNumber.length !== 12) {
      Alert.alert('Validation Error', 'Please enter a valid 12-digit Aadhaar number.');
      return;
    }

    setLoading(true);
    try {
      const profile = await getProfile();
      const payload = {
        ...applicationData,
        mobile_number: profile.profile?.phone || '9999999999',
        pan_image: completed.pan,
        aadhaar_front_image: completed.aadhaarFront,
        aadhaar_back_image: completed.aadhaarBack,
        bank_statement: completed.bank,
        selfie: completed.selfie,
        loan_type: 'personal',
        pan_number: panNumber || applicationData?.pan_number,
        aadhaar_number: aadhaarNumber,
      };
      const response = await submitPersonalLoan(payload);
      navigation.navigate('PersonalLoanStatus', {
        item: response.application
      });
    } catch (error) {
      Alert.alert('Sync Failed', error.message || 'Verification link broken.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

      {/* DARK TOP SECTION */}
      <View style={styles.topSection}>
        <SafeAreaView edges={['top']}>
          <View style={styles.systemStatusBar}>
            <View style={styles.systemStatusLeft}>
              <View style={styles.shieldPulseWrap}>
                <Image source={require('../../assets/security.png')} style={styles.systemIcon} />
              </View>
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • SECURITY NODE</Text>
            </View>
            <Text style={styles.identityCode}>STEP 04/04</Text>
          </View>

          <View style={styles.screenHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image source={require('../../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.headerTitle}>KYC VERIFICATION</Text>
              <Text style={styles.headerSubTitle}>IDENTITY HANDSHAKE</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.auditTrackWrapper}>
            <View style={styles.auditHeader}>
              <Text style={styles.auditTitle}>VERIFICATION PROGRESS</Text>
              <Text style={styles.auditPercent}>{Math.round(progress)}%</Text>
            </View>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${progress}%` }]} />
            </View>
          </View>
        </SafeAreaView>
      </View>

      {/* WHITE CARD CONTENT */}
      <View style={styles.whiteCardContainer}>
        <View style={styles.cardHandle} />

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} bounces={false}>
          {DOCS.map(doc => {
            const isDone = !!completed[doc.key];
            const isScanning = scanningKey === doc.key;
            return (
              <TouchableOpacity
                key={doc.key}
                style={[styles.docCard, isDone && styles.docCardDone]}
                onPress={() => !isScanning && pickDocument(doc.key)}
                activeOpacity={0.8}
                disabled={isScanning}
              >
                <View style={[styles.docIconBg, isDone && styles.docIconBgDone]}>
                  {isDone ? (
                    <Image source={{ uri: completed[doc.key].uri }} style={styles.previewImage} />
                  ) : (
                    <Image source={doc.icon} style={styles.docIcon} />
                  )}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.docTitle}>{doc.title}</Text>
                  <Text style={styles.docSubtitle}>{doc.subtitle}</Text>
                </View>
                <View style={styles.statusWrap}>
                  {isScanning ? (
                    <ActivityIndicator color="#6366F1" size="small" />
                  ) : isDone ? (
                    <View style={styles.checkCircle}>
                      <Text style={{ color: '#FFFFFF', fontSize: 10 }}>✓</Text>
                    </View>
                  ) : (
                    <Image source={require('../../assets/upload.png')} style={styles.uploadIcon} />
                  )}
                </View>
              </TouchableOpacity>
            );
          })}

          <View style={{ marginTop: 20 }}>
            {completed.pan && (
              <View style={styles.ocrBox}>
                <Text style={styles.ocrLabel}>VERIFIED PAN NUMBER</Text>
                <TextInput
                  style={styles.ocrInput}
                  value={panNumber}
                  onChangeText={t => setPanNumber(t.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                  placeholder="ABCDE1234F"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="characters"
                  maxLength={10}
                />
              </View>
            )}
            {completed.aadhaarFront && (
              <View style={styles.ocrBox}>
                <Text style={styles.ocrLabel}>VERIFIED AADHAAR NUMBER</Text>
                <TextInput
                  style={styles.ocrInput}
                  value={aadhaarNumber}
                  onChangeText={t => setAadhaarNumber(t.replace(/[^0-9]/g, ''))}
                  placeholder="0000 0000 0000"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                  maxLength={12}
                />
              </View>
            )}
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            style={[styles.ctaBtn, (progress < 100 || loading) && styles.ctaBtnDisabled]}
            disabled={progress < 100 || loading}
            onPress={handleSubmit}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.ctaBtnText}>
                  {progress === 100 ? 'ESTABLISH LOAN PROTOCOL' : 'AWAITING DOCUMENTS'}
                </Text>
                <View style={styles.btnArrowCircle}>
                  <Text style={styles.btnArrow}>→</Text>
                </View>
              </>
            )}
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>

      {/* Scanning Modal */}
      <Modal visible={!!scanningKey} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.scanModal}>
            <ActivityIndicator color="#3B82F6" size="large" />
            <Text style={styles.scanModalTitle}>Verifying Document</Text>
            <Text style={styles.scanModalSub}>Scanning & validating your document...</Text>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  topSection: { backgroundColor: '#070B1E', paddingBottom: 20 },
  systemStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  systemStatusLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  shieldPulseWrap: { padding: 2 },
  systemIcon: { width: 12, height: 12, tintColor: '#3B82F6' },
  systemBrandText: { color: 'rgba(255,255,255,0.7)', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 0.8 },
  identityCode: { color: '#64748B', fontSize: 9, fontFamily: FONTS.bold },
  screenHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 10,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: { width: 18, height: 18, tintColor: '#FFFFFF' },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontFamily: FONTS.bold, letterSpacing: 0.5 },
  headerSubTitle: { color: '#64748B', fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 2, marginTop: 4 },
  auditTrackWrapper: {
    paddingHorizontal: 25,
    marginTop: 25,
    marginBottom: 10,
  },
  auditHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  auditTitle: { color: '#64748B', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 1.5 },
  auditPercent: { color: '#3B82F6', fontSize: 16, fontFamily: FONTS.bold },
  progressBar: { height: 5, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 10 },
  progressFill: { height: '100%', backgroundColor: '#3B82F6', borderRadius: 10 },
  whiteCardContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    paddingTop: 15,
  },
  cardHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20,
  },
  scrollContent: { paddingHorizontal: 22, paddingTop: 10 },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
  },
  docCardDone: {
    borderColor: '#DCFCE7',
    backgroundColor: '#F8FAFC',
  },
  docIconBg: {
    width: 54,
    height: 54,
    borderRadius: 15,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    overflow: 'hidden',
  },
  docIconBgDone: {
    backgroundColor: '#DCFCE7',
  },
  docIcon: { width: 20, height: 20, tintColor: '#64748B' },
  previewImage: { width: '100%', height: '100%', resizeMode: 'cover' },
  docTitle: { color: '#0F172A', fontSize: 14, fontFamily: FONTS.bold },
  docSubtitle: { color: '#94A3B8', fontSize: 9, fontFamily: FONTS.bold, marginTop: 2, letterSpacing: 0.5 },
  statusWrap: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#22C55E',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadIcon: { width: 16, height: 16, tintColor: '#3B82F6' },
  ocrBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 22,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  ocrLabel: { color: '#64748B', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 1, marginBottom: 8 },
  ocrInput: { color: '#0F172A', fontSize: 15, fontFamily: FONTS.bold, padding: 0 },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
  },
  ctaBtn: {
    marginTop: 40,
    height: 65,
    borderRadius: 22,
    backgroundColor: '#0F172A',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    gap: 15,
  },
  ctaBtnDisabled: { opacity: 0.6 },
  ctaBtnText: { color: '#FFFFFF', fontSize: 14, fontFamily: FONTS.bold, letterSpacing: 1.5 },
  btnArrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnArrow: { color: '#FFFFFF', fontSize: 18, fontFamily: FONTS.bold, marginTop: -2 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  scanModal: {
    width: '75%',
    backgroundColor: '#FFF',
    borderRadius: 30,
    padding: 35,
    alignItems: 'center',
    elevation: 20,
  },
  scanModalTitle: { color: '#0F172A', fontSize: 16, fontFamily: FONTS.bold, marginTop: 20 },
  scanModalSub: { color: '#94A3B8', fontSize: 12, fontFamily: FONTS.medium, marginTop: 5, textAlign: 'center' },
});
