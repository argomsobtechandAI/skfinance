import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  TextInput,
  Dimensions,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  KeyboardAvoidingView,
  ScrollView,
  Platform
} from 'react-native';
import COLORS from '../constants/colors';

const { width } = Dimensions.get('window');

export default function Elite2Screen({ navigation, route }) {
  const { phone, otp_simulated } = route.params || {};
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [loading, setLoading] = useState(false);
  const inputRefs = useRef([]);

  // Auto-fill OTP in development/testing if simulate is active
  useEffect(() => {
    if (otp_simulated) {
      console.log('CIPHER ISSUED:', otp_simulated);
    }
  }, [otp_simulated]);

  const handleOtpChange = (text, index) => {
    if (text && !/^\d+$/.test(text)) return;
    const newOtp = [...otp];
    newOtp[index] = text;
    setOtp(newOtp);
    if (text && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e, index) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleSync = () => {
    const enteredOtp = otp.join('');
    if (enteredOtp !== otp_simulated) {
      Alert.alert('Cipher Mismatch', 'The entered verification code is incorrect. Please try again.');
      return;
    }

    setLoading(true);
    // Simulate synchronization delay
    setTimeout(() => {
      setLoading(false);
      navigation.navigate('Elite3Screen');
    }, 2000);
  };

  const isOtpComplete = otp.every(digit => digit !== '');

  const maskedPhone = phone ? phone.substring(0, 3) + 'XXX XXX' + phone.slice(-2) : 'Registered Number';

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          {/* HEADER */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Image
                source={require('../assets/back.png')}
                style={styles.backIcon}
              />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Verification</Text>
            <View style={{ width: 40 }} />
          </View>

          <ScrollView
            bounces={false}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ flexGrow: 1 }}
          >
            <View style={styles.topSection}>
              <View style={styles.deviceIconCircle}>
                <Image
                  source={require('../assets/smartphone.png')}
                  style={styles.phoneIconLarge}
                />
              </View>
              <Text style={styles.mainTitle}>HANDSHAKE CIPHER</Text>
              <Text style={styles.subtitle}>
                Enter the 6-digit verification code sent to{'\n'}
                your registered number <Text style={styles.highlightText}>+91 {maskedPhone}</Text>
              </Text>
            </View>

            {/* WHITE CARD */}
            <View style={styles.contentCard}>
              <Text style={styles.sectionLabel}>INPUT SECURE CIPHER</Text>

              <View style={styles.otpRow}>
                {otp.map((digit, index) => (
                  <TextInput
                    key={index}
                    ref={ref => (inputRefs.current[index] = ref)}
                    style={styles.otpInput}
                    value={digit}
                    onChangeText={text => handleOtpChange(text, index)}
                    onKeyPress={e => handleKeyPress(e, index)}
                    keyboardType="number-pad"
                    maxLength={1}
                    selectTextOnFocus
                    placeholder="-"
                    placeholderTextColor="#CBD5E1"
                    cursorColor={COLORS.primary}
                    editable={!loading}
                  />
                ))}
              </View>

              <TouchableOpacity style={styles.resendBtn} disabled={loading}>
                <Text style={styles.resendText}>Didn't receive code? </Text>
                <Text style={styles.resendLink}>Resend Cipher</Text>
              </TouchableOpacity>

              <View style={styles.securityBadge}>
                <Image source={require('../assets/lock.png')} style={styles.lockIconSmall} />
                <Text style={styles.securityText}>{loading ? 'SYNCHRONIZING SECURE TUNNEL...' : 'AES-256 TUNNEL ENCRYPTION ACTIVE'}</Text>
              </View>

              {/* STICKY FOOTER MOVED INSIDE CARD FOR BETTER SCROLLING */}
              <View style={styles.footerInner}>
                <TouchableOpacity
                  style={[
                    styles.primaryButton,
                    (!isOtpComplete || loading) && styles.buttonDisabled,
                  ]}
                  onPress={handleSync}
                  disabled={!isOtpComplete || loading}
                >
                  {loading ? (
                    <ActivityIndicator color={COLORS.white} />
                  ) : (
                    <>
                      <Text style={styles.primaryButtonText}>SYNC & FINALIZE REPORT</Text>
                      <Text style={styles.arrowIcon}>›</Text>
                    </>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B1E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  backIcon: {
    width: 20,
    height: 20,
    tintColor: COLORS.white,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
  },
  topSection: {
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingTop: 30,
    paddingBottom: 50,
  },
  deviceIconCircle: {
    width: 100,
    height: 100,
    borderRadius: 35,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.primary + '33',
  },
  phoneIconLarge: {
    width: 44,
    height: 44,
    tintColor: COLORS.primary,
  },
  mainTitle: {
    color: COLORS.white,
    fontSize: 26,
    fontFamily: 'Poppins-Bold',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    color: COLORS.gray,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'Poppins-Medium',
    opacity: 0.8,
  },
  highlightText: {
    color: COLORS.primary,
    fontFamily: 'Poppins-Bold',
  },
  contentCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingTop: 40,
    paddingHorizontal: 25,
  },
  sectionLabel: {
    color: COLORS.gray,
    fontSize: 11,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 2,
    marginBottom: 25,
    textAlign: 'center',
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 35,
  },
  otpInput: {
    width: (width - 100) / 6,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#F8FAFC',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    color: COLORS.darkText,
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
    textAlign: 'center',
  },
  resendBtn: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 40,
  },
  resendText: {
    color: COLORS.gray,
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
  },
  resendLink: {
    color: COLORS.primary,
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
  },
  securityBadge: {
    backgroundColor: '#F1F5F9',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  lockIconSmall: {
    width: 14,
    height: 14,
    tintColor: COLORS.gray,
  },
  securityText: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 0.5,
  },
  footerInner: {
    marginTop: 'auto',
    paddingVertical: 30,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 20,
  },
  buttonDisabled: {
    backgroundColor: '#94A3B8',
    opacity: 0.5,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 1,
  },
  arrowIcon: {
    color: COLORS.white,
    fontSize: 20,
    marginLeft: 10,
    fontFamily: 'Poppins-Bold',
  },
});