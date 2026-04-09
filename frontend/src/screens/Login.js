
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Animated,
  Dimensions,
} from 'react-native';
import { login as apiLogin, verifyOtp } from '../api/auth';
import COLORS from '../constants/colors';
import { FONTS } from '../constants/fonts';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../constants/AuthContext';
import { SafeAreaView } from 'react-native-safe-area-context';

const FIELD_HEIGHT = 54;

const ROLE_CONFIG = {
  CUSTOMER: {
    title: 'SHREEJA FINANCE',
    subtitle: 'ENTER MOBILE NUMBER',
    placeholder: 'IDENTIFIER',
    btnText: 'REQUEST SECURE CIPHER',
    color: COLORS.primary,
    handshake: 'RETAIL HANDSHAKE',
  },
  PARTNER: {
    title: 'SHREEJA FINANCE PARTNER',
    subtitle: 'ENTER MOBILE NUMBER',
    placeholder: 'MOBILE NUMBER',
    btnText: 'REQUEST SECURE CIPHER',
    color: '#22C55E',
    handshake: 'ENTERPRISE NODE',
  },
  EMPLOYEE: {
    title: 'SHREEJA FINANCE EMPLOYEE',
    subtitle: 'EMPLOYEE ID OR MOBILE',
    placeholder: 'NODE-ID',
    btnText: 'REQUEST SECURE CIPHER',
    color: '#F59E0B',
    handshake: 'HQ INTERNAL',
  }
};

const Login = () => {
  const { login } = useAuth();
  const navigation = useNavigation();

  const [selectedRole, setSelectedRole] = useState(null);
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [showOtpInput, setShowOtpInput] = useState(false);
  const [loading, setLoading] = useState(false);
  const [verifiedPhone, setVerifiedPhone] = useState('');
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

  const currentRole = selectedRole ? ROLE_CONFIG[selectedRole] : null;

  const handleBack = () => {
    setSelectedRole(null);
    setMobile('');
    setOtp('');
    setError(false);
    setShowOtpInput(false);
  };

  const goToLogin = () => {
    setSelectedRole(null);
    setMobile('');
    setOtp('');
    setError(false);
    setShowOtpInput(false);
    navigation.navigate('Login');
  };

  const handleContinue = async () => {
    if (mobile.trim().length < 3) {
      setError(true);
      return;
    }
    setError(false);
    setLoading(true);
    try {
      await AsyncStorage.multiRemove([
        'access_token',
        'user_id',
        'user_role',
        'user_data',
      ]);

      // Use the updated API structure
      const response = await apiLogin({ identifier: mobile });
      console.log('LOGIN API RESPONSE:', response);

      // Save the REAL phone number returned by the server for verification
      if (response.phone) {
        setVerifiedPhone(response.phone);
      }

      setLoading(false);
      setShowOtpInput(true);

      // TRIGGER PREMIUM NOTIFICATION
      if (response.otp_simulated) {
        setNotificationData({
          otp: String(response.otp_simulated),
          phone: response.phone
        });
        setShowNotification(true);
      } else {
        Alert.alert('Success', 'OTP sent to your mobile number');
      }
    } catch (err) {
      setLoading(false);
      Alert.alert('Identity Failed', err.message || err.error || 'Identity not found in node network.');
    }
  };

  const handleCommitSession = async () => {
    try {
      setLoading(true);
      // We need to use the phone returned by the login API for verification
      // If mobile was 'EMP-001', verifiedPhone will be the actual '9000000001'
      console.log('[FrontEnd] Attempting Verification with:', {
        phone: verifiedPhone || mobile,
        otp: otp
      });
      const response = await verifyOtp(verifiedPhone || mobile, otp);

      const apiRole = response.role;
      const uiRole = selectedRole;

      if (apiRole && apiRole !== uiRole) {
        Alert.alert(
          'Node Mismatch',
          `This identity is registered as ${apiRole}. Protocol restricted.`
        );
        setLoading(false);
        return;
      }

      if (uiRole === 'PARTNER' && response.status === 'PENDING') {
        Alert.alert(
          'Manual Audit in Progress',
          'Your partner terminal is currently under review by our team. You will be able to access the network once approved.'
        );
        setLoading(false);
        return;
      }

      if (uiRole === 'PARTNER' && response.status === 'REJECTED') {
        Alert.alert(
          'Access Denied',
          'Your partner application has been rejected by administration.'
        );
        setLoading(false);
        return;
      }

      if (response.session?.access_token) {
        await AsyncStorage.setItem('access_token', String(response.session.access_token));
      }

      if (response.user_id) {
        await AsyncStorage.setItem('user_id', String(response.user_id));
      }

      await AsyncStorage.setItem('user_role', String(uiRole));

      await login(
        String(response.session?.access_token),
        String(response.user_id),
        String(uiRole)
      );

    } catch (error) {
      console.error('[FrontEnd] verification error:', error);
      const errorMessage = error?.message || error?.error || 'Verification failed';
      Alert.alert('Cipher Invalid', String(errorMessage));
    } finally {
      setLoading(false);
    }
  };

  const renderPhoneInput = () => {
    const isEmployee = selectedRole === 'EMPLOYEE';
    const isPureNumber = /^\d+$/.test(mobile);

    return (
      <View style={[styles.phoneInputContainer, isFocused && { borderColor: currentRole.color }]}>
        {!isEmployee && isPureNumber && mobile.length > 0 && (
          <Text style={styles.countryCode}>+91</Text>
        )}
        <TextInput
          style={styles.phoneInput}
          placeholder={currentRole.placeholder}
          placeholderTextColor="#94A3B8"
          keyboardType={isEmployee ? "default" : "number-pad"}
          value={mobile}
          onChangeText={(text) => {
            if (!isEmployee) {
              // Only allow numbers for Partner/Customer
              const cleaned = text.replace(/[^0-9]/g, '');
              setMobile(cleaned);
            } else {
              setMobile(text);
            }
          }}
          maxLength={isEmployee ? 15 : 10}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          autoCapitalize={isEmployee ? "characters" : "none"}
        />
        <Image
          source={require('../../src/assets/smartphone.png')}
          style={[styles.phoneIcon, isFocused && { tintColor: currentRole.color }]}
        />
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
            Your secure login OTP is <Text style={styles.otpHighlight}>{notificationData.otp}</Text>.
            Valid for 10 minutes. Do not share this secure cipher.
          </Text>
        </View>
        <View style={styles.notifHandle} />
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      {renderNotification()}
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

      {/* TOP SECTION (DARK) */}
      <SafeAreaView edges={['top']} style={styles.topSection}>
        <View style={styles.imageCointainer}>
          <Image
            source={require('../../src/assets/security.png')}
            style={[styles.logo, { tintColor: currentRole?.color || COLORS.primary }]}
          />
        </View>

        <Text style={styles.title}>SHREEJA FINANCE.</Text>
        <Text style={styles.subtitle}>IDENTITY HUB</Text>
      </SafeAreaView>

      {/* CONTENT CARD (WHITE) */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.whiteCard}>
            {/* ================= STEP 1: ROLE SELECTION ================= */}
            {!selectedRole && (
              <>
                <Text style={styles.heading}>TERMINAL GATEWAY</Text>
                <Text style={styles.subHeading}>SELECT IDENTITY PROTOCOL</Text>

                {/* CUSTOMER */}
                <TouchableOpacity
                  style={styles.card}
                  onPress={() => setSelectedRole('CUSTOMER')}
                >
                  <View style={styles.logoView}>
                    <Image
                      source={require('../../src/assets/security.png')}
                      style={[styles.optionImage, { tintColor: ROLE_CONFIG.CUSTOMER.color }]}
                    />
                  </View>
                  <View style={styles.textBox}>
                    <Text style={styles.cardTitle}>CUSTOMER</Text>
                    <Text style={styles.cardSub}>{ROLE_CONFIG.CUSTOMER.handshake}</Text>
                  </View>
                </TouchableOpacity>

                {/* PARTNER */}
                <TouchableOpacity
                  style={styles.card}
                  onPress={() => setSelectedRole('PARTNER')}
                >
                  <View style={styles.logoView}>
                    <Image
                      source={require('../../src/assets/security.png')}
                      style={[styles.optionImage, { tintColor: ROLE_CONFIG.PARTNER.color }]}
                    />
                  </View>
                  <View style={styles.textBox}>
                    <Text style={styles.cardTitle}>PARTNER</Text>
                    <Text style={styles.cardSub}>{ROLE_CONFIG.PARTNER.handshake}</Text>
                  </View>
                </TouchableOpacity>

                {/* EMPLOYEE */}
                <TouchableOpacity
                  style={styles.card}
                  onPress={() => setSelectedRole('EMPLOYEE')}
                >
                  <View style={styles.logoView}>
                    <Image
                      source={require('../../src/assets/security.png')}
                      style={[styles.optionImage, { tintColor: ROLE_CONFIG.EMPLOYEE.color }]}
                    />
                  </View>
                  <View style={styles.textBox}>
                    <Text style={styles.cardTitle}>EMPLOYEE</Text>
                    <Text style={styles.cardSub}>{ROLE_CONFIG.EMPLOYEE.handshake}</Text>
                  </View>
                </TouchableOpacity>
              </>
            )}

            {/* ================= STEP 2: AUTHENTICATION ================= */}
            {selectedRole && (
              <>
                {/* BACK BUTTON */}
                {!showOtpInput && (
                  <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
                    <Image
                      source={require('../../src/assets/back.png')}
                      style={[styles.backimg, { tintColor: COLORS.gray }]}
                    />
                    <Text style={styles.backText}>CHANGE PROTOCOL</Text>
                  </TouchableOpacity>
                )}

                {/* MOBILE NUMBER ENTRY */}
                {!showOtpInput && (
                  <>
                    <View style={{ width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 15 }}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.heading}>{currentRole.title}</Text>
                        <Text style={styles.subHeading}>{currentRole.subtitle}</Text>
                      </View>
                    </View>

                    {error && (
                      <View style={styles.errorBox}>
                        <Image
                          source={require('../../src/assets/mark.png')}
                          style={styles.errorIcon}
                        />
                        <Text style={styles.errorText}>
                          PLEASE ENTER A VALID MOBILE NUMBER
                        </Text>
                      </View>
                    )}

                    {renderPhoneInput()}

                    <TouchableOpacity
                      style={[
                        styles.continueBtn,
                        { backgroundColor: currentRole.color },
                        mobile.trim().length < 3 && { opacity: 0.5 }
                      ]}
                      onPress={handleContinue}
                      disabled={mobile.trim().length < 3 || loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFF" />
                      ) : (
                        <>
                          <Text style={styles.continueText}>{currentRole.btnText}</Text>
                          <Image
                            source={require('../../src/assets/right-arrow.png')}
                            style={{ tintColor: COLORS.white, marginLeft: 15, height: 15, width: 15 }}
                          />
                        </>
                      )}
                    </TouchableOpacity>
                  </>
                )}

                {/* OTP ENTRY */}
                {showOtpInput && (
                  <>
                    <Text style={[styles.heading, { textAlign: 'center' }]}>AUTHCIPHER</Text>
                    <Text style={[styles.subHeading, { textAlign: 'center' }]}>
                      ENTER THE 6-DIGIT SECURE HANDSHAKE CODE
                    </Text>

                    <View style={[styles.phoneInputContainer, { marginTop: 10 }, isFocused && { borderColor: currentRole.color }]}>
                      <Image
                        source={require('../../src/assets/lock.png')}
                        style={{ tintColor: isFocused ? currentRole.color : '#94A3B8', height: 18, width: 18 }}
                      />
                      <TextInput
                        style={[styles.phoneInput, { letterSpacing: 8, textAlign: 'center' }]}
                        placeholder="******"
                        placeholderTextColor="#94A3B8"
                        keyboardType="number-pad"
                        value={otp}
                        onChangeText={setOtp}
                        maxLength={6}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                      />
                    </View>

                    <TouchableOpacity
                      style={[
                        styles.continueBtn,
                        { backgroundColor: currentRole.color },
                        otp.length !== 6 && { opacity: 0.5 }
                      ]}
                      onPress={handleCommitSession}
                      disabled={otp.length !== 6 || loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFF" />
                      ) : (
                        <>
                          <Text style={styles.continueText}>COMMIT SESSION</Text>
                          <Image
                            source={require('../../src/assets/right-arrow.png')}
                            style={{ tintColor: COLORS.white, marginLeft: 15, height: 15, width: 15 }}
                          />
                        </>
                      )}
                    </TouchableOpacity>
                  </>
                )}
              </>
            )}

            {/* FOOTER ACTION */}
            {!selectedRole ? (
              <View style={styles.footerAction}>
                <Text style={styles.footerText}>Don't have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                  <Text style={styles.footerLink}>Register here</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <View style={{ width: '100%', marginTop: 40, alignItems: 'center' }}>
                {/* BACK TO LOGIN (Wait, user said go back logic is already there in OTP) */}
                {selectedRole !== 'CUSTOMER' && (
                  <View style={styles.noteContainer}>
                    <Text style={styles.noteText}>
                      DEMO TUNNEL: ENTERPRISE ROLES UTILIZE DYNAMIC SESSION NODES.
                    </Text>
                  </View>
                )}

                {showOtpInput && (
                  <TouchableOpacity onPress={goToLogin} style={{ marginTop: 20 }}>
                    <Text style={[styles.footerLink, { color: currentRole.color }]}>BACK TO LOGIN</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default Login;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B1E',
  },
  topSection: {
    paddingTop: 10,
    paddingBottom: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageCointainer: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.03)',
    marginBottom: 5,
  },
  logo: {
    width: 40,
    height: 40,
    resizeMode: 'contain',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 26,
    marginTop: 10,
    marginBottom: 8,
    fontFamily: "Poppins-SemiBold",
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 12,
    letterSpacing: 4,
    marginBottom: 15,
    fontFamily: FONTS.medium,
    textTransform: 'uppercase',
  },
  whiteCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingHorizontal: 25,
    paddingTop: 40,
    paddingBottom: 40,
    alignItems: 'center',
  },
  heading: {
    color: COLORS.darkText,
    fontSize: 20,
    fontFamily: FONTS.semiBold,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  subHeading: {
    color: '#64748B',
    fontSize: 11,
    marginBottom: 25,
    fontFamily: FONTS.semiBold,
    textTransform: 'uppercase',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    backgroundColor: '#F8FAFC',
    borderRadius: 25,
    marginVertical: 8,
    paddingVertical: 18,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  logoView: {
    borderRadius: 20,
    borderColor: '#E2E8F0',
    borderWidth: 1,
    padding: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  optionImage: {
    height: 30,
    width: 30,
    resizeMode: 'contain',
  },
  textBox: {
    marginLeft: 14,
  },
  cardTitle: {
    color: COLORS.darkText,
    fontSize: 15,
    fontFamily: FONTS.semiBold,
    textTransform: 'uppercase',
  },
  cardSub: {
    color: '#64748B',
    fontSize: 11,
    marginTop: 2,
    fontFamily: FONTS.regular,
    textTransform: 'uppercase',
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },
  backText: {
    color: COLORS.gray,
    fontSize: 14,
    fontFamily: FONTS.medium,
    marginLeft: 10,
    textTransform: 'uppercase',
  },
  errorBox: {
    width: '100%',
    height: FIELD_HEIGHT,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
    borderRadius: 22,
    marginTop: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  errorIcon: {
    height: 18,
    width: 18,
    tintColor: '#EF4444',
    marginRight: 10,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    fontFamily: FONTS.medium,
    textTransform: 'uppercase',
    flexShrink: 1,
  },
  phoneInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    height: FIELD_HEIGHT,
    backgroundColor: '#F8FAFC',
    borderRadius: 32,
    paddingHorizontal: 20,
    marginTop: 15,
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
  },
  countryCode: {
    color: COLORS.darkText,
    fontSize: 14,
    fontFamily: FONTS.semiBold,
    marginRight: 10,
  },
  phoneInput: {
    flex: 1,
    height: FIELD_HEIGHT,
    color: COLORS.darkText,
    fontSize: 15,
    fontFamily: FONTS.medium,
    paddingHorizontal: 10,
  },
  phoneIcon: {
    height: 18,
    width: 18,
    tintColor: '#94A3B8',
    marginLeft: 10,
  },
  continueBtn: {
    marginTop: 30,
    height: FIELD_HEIGHT,
    width: '100%',
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  continueText: {
    color: '#FFF',
    fontSize: 14,
    fontFamily: FONTS.semiBold,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  backimg: {
    height: 18,
    width: 18,
  },
  footerAction: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 30,
  },
  footerText: {
    color: '#64748B',
    fontSize: 13,
    fontFamily: FONTS.medium,
  },
  footerLink: {
    color: COLORS.primary,
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    textDecorationLine: 'underline',
  },
  noteContainer: {
    width: '100%',
    padding: 24,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    backgroundColor: '#F8FAFC',
    marginTop: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noteText: {
    color: '#94A3B8',
    fontSize: 10,
    fontFamily: FONTS.semiBold,
    textAlign: 'center',
    letterSpacing: 1,
    lineHeight: 16,
  },
  // PREMIUM NOTIFICATION STYLES
  notificationBanner: {
    position: 'absolute',
    top: 50,
    left: 15,
    right: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderRadius: 24,
    padding: 16,
    zIndex: 99999,
    flexDirection: 'column',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 20,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  notificationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  notificationAppIcon: {
    width: 24,
    height: 24,
    backgroundColor: '#070B1E',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  notifIcon: {
    width: 14,
    height: 14,
    tintColor: '#FFF',
  },
  notificationAppName: {
    fontSize: 12,
    color: '#64748B',
    fontFamily: FONTS.semiBold,
    letterSpacing: 1,
    flex: 1,
  },
  notificationTime: {
    fontSize: 11,
    color: '#94A3B8',
    fontFamily: FONTS.medium,
    marginRight: 10,
  },
  closeNotif: {
    padding: 4,
  },
  closeNotifText: {
    fontSize: 14,
    color: '#94A3B8',
    fontWeight: 'bold',
  },
  notificationBody: {
    paddingLeft: 4,
  },
  notificationTitle: {
    fontSize: 15,
    color: '#0F172A',
    fontFamily: FONTS.bold,
    marginBottom: 2,
  },
  notificationMessage: {
    fontSize: 13,
    color: '#475569',
    fontFamily: FONTS.medium,
    lineHeight: 18,
  },
  otpHighlight: {
    color: COLORS.primary,
    fontFamily: FONTS.bold,
    fontSize: 16,
  },
  notifHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: 12,
  },
});