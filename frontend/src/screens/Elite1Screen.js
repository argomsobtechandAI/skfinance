import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../constants/colors';
import client from '../api/client';

import EliteModal from '../components/EliteModal';

export default function Elite1Screen({ navigation }) {
  const [isAgreed, setIsAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userPhone, setUserPhone] = useState('Loading...');
  const [showModal, setShowModal] = useState(false);
  const [otpData, setOtpData] = useState({ phone: '', code: '' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const resp = await client.get('/user/profile');
      const data = resp.data.profile || resp.data;
      if (data.phone) {
        // Mask phone for security
        const ph = data.phone;
        const masked = ph.length > 5 ? ph.substring(0, 3) + 'XXX XXX' + ph.slice(-2) : ph;
        setUserPhone('+91 ' + masked);
      }
    } catch (e) {
      console.log('Error fetching phone', e);
      setUserPhone('N/A');
    }
  };

  const handleAuthorize = async () => {
    if (!isAgreed) return;

    try {
      setLoading(true);
      const resp = await client.post('/loans/elite/send-otp');
      const code = resp.data.otp_simulated;

      setOtpData({ phone: resp.data.phone, code });
      setShowModal(true);
    } catch (error) {
      Alert.alert('Protocol Error', 'Failed to synchronize with Experian node. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const confirmOtp = () => {
    setShowModal(false);
    navigation.navigate('Elite2Screen', {
      phone: otpData.phone,
      otp_simulated: otpData.code
    });
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

      <SafeAreaView style={styles.container}>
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
          <Text style={styles.headerTitle}>Bureau Protocol</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          bounces={false}
        >
          {/* TOP SECTION (DARK) */}
          <View style={styles.topSection}>
            <View style={styles.securityIconBox}>
              <Image
                source={require('../assets/security.png')}
                style={styles.shieldIconLarge}
              />
            </View>
            <Text style={styles.mainTitle}>CREDIT HANDSHAKE</Text>
            <Text style={styles.subtitle}>
              Experian node authorization required{'\n'}
              for secure trade-line synchronization.
            </Text>
          </View>

          {/* CONTENT CARD (WHITE) */}
          <View style={styles.contentCard}>
            <Text style={styles.sectionLabel}>IDENTITY SYMBOL</Text>

            <View style={styles.phoneBadgeCard}>
              <View style={styles.phoneIconCircle}>
                <Image
                  source={require('../assets/phone.png')}
                  style={styles.phoneIcon}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.badgeLabel}>REGISTERED NODE</Text>
                <Text style={styles.badgeValue}>{userPhone}</Text>
              </View>
            </View>

            <Text style={styles.sectionLabel}>SECURITY LOGIC</Text>

            <View style={styles.logicRow}>
              <View style={[styles.logicIconCircle, { backgroundColor: '#F1F5F9' }]}>
                <Image source={require('../assets/lock.png')} style={styles.logicIconSmall} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.logicTitle}>RSA-256 Encryption</Text>
                <Text style={styles.logicDesc}>VAULT access is ephemeral and strictly encrypted.</Text>
              </View>
            </View>

            <View style={styles.logicRow}>
              <View style={[styles.logicIconCircle, { backgroundColor: '#F1F5F9' }]}>
                <Image source={require('../assets/fingerprint.png')} style={styles.logicIconSmall} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.logicTitle}>Soft Analysis</Text>
                <Text style={styles.logicDesc}>Synchronization does not impact your credit score.</Text>
              </View>
            </View>

            {/* AGREEMENT */}
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => setIsAgreed(!isAgreed)}
              style={styles.checkboxContainer}
            >
              <View style={[styles.checkbox, isAgreed && styles.checkboxChecked]}>
                {isAgreed && <Text style={styles.checkMark}>✓</Text>}
              </View>
              <Text style={styles.agreementText}>
                Authorize Shreeji Finance to fetch core PII from Experian node for underwritng. I agree to
                <Text style={styles.linkText}> CIC Terms</Text>.
              </Text>
            </TouchableOpacity>

            <View style={{ height: 100 }} />
          </View>
        </ScrollView>

        <EliteModal
          visible={showModal}
          title="SHREEJI SECURE NODE"
          message={`Bureau cipher issued: ${otpData.code}. Please enter this in the handshake screen.`}
          type="otp"
          onConfirm={confirmOtp}
          onClose={() => setShowModal(false)}
        />

        {/* FOOTER */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.primaryButton,
              (!isAgreed || loading) && styles.buttonDisabled,
            ]}
            onPress={handleAuthorize}
            disabled={!isAgreed || loading}
          >
            {loading ? (
              <ActivityIndicator color={COLORS.white} />
            ) : (
              <>
                <Text style={styles.primaryButtonText}>AUTHORIZE PROTOCOL</Text>
                <Text style={styles.arrowIcon}>›</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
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
  scrollContent: {
    flexGrow: 1,
  },
  topSection: {
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingTop: 20,
    paddingBottom: 40,
  },
  securityIconBox: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.primary + '33',
  },
  shieldIconLarge: {
    width: 40,
    height: 40,
    tintColor: COLORS.primary,
  },
  mainTitle: {
    color: COLORS.white,
    fontSize: 28,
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
  contentCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingTop: 40,
    paddingHorizontal: 30,
  },
  sectionLabel: {
    color: COLORS.gray,
    fontSize: 11,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 2,
    marginBottom: 20,
    marginTop: 10,
  },
  phoneBadgeCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    marginBottom: 30,
  },
  phoneIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  phoneIcon: {
    width: 20,
    height: 20,
    tintColor: COLORS.primary,
  },
  badgeLabel: {
    color: COLORS.gray,
    fontSize: 10,
    fontFamily: 'Poppins-Bold',
  },
  badgeValue: {
    color: COLORS.darkText,
    fontSize: 18,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 0.5,
  },
  logicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 25,
    gap: 16,
  },
  logicIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logicIconSmall: {
    width: 18,
    height: 18,
    tintColor: COLORS.gray,
  },
  logicTitle: {
    color: COLORS.darkText,
    fontSize: 15,
    fontFamily: 'Poppins-Bold',
  },
  logicDesc: {
    color: COLORS.gray,
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    lineHeight: 18,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 30,
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#E2E8F0',
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 2,
  },
  checkboxChecked: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  checkMark: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: 'Bold',
  },
  agreementText: {
    flex: 1,
    color: COLORS.gray,
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    lineHeight: 20,
  },
  linkText: {
    color: COLORS.primary,
    fontFamily: 'Poppins-Bold',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 30,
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