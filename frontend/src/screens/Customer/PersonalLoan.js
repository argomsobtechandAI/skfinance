import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/colors';
import { FONTS } from '../../constants/fonts';

const { width, height } = Dimensions.get('window');

export default function PersonalLoan({ navigation }) {
  const BulletItem = ({ text, color, icon }) => (
    <View style={styles.eligibilityNode}>
      <View style={[styles.nodeIconBox, { backgroundColor: `${color}10` }]}>
        <Image
          source={icon || require('../../assets/check-mark.png')}
          style={[styles.nodeIcon, { tintColor: color }]}
        />
      </View>
      <View style={styles.nodeTextContent}>
        <Text style={styles.nodeValue}>{text}</Text>
      </View>
    </View>
  );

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
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • FLEXI HUB</Text>
            </View>
            <Text style={styles.identityCode}>GATEWAY: 02</Text>
          </View>

          <View style={styles.screenHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image source={require('../../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>PERSONAL FLEXI</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.heroArea}>
            <View style={styles.walletIconBox}>
              <Image source={require('../../assets/Customer/wallet.png')} style={styles.heroWalletIcon} />
            </View>
            <View>
              <Text style={styles.heroTitle}>FLEXI LOAN NODE</Text>
              <View style={styles.sanctionBadge}>
                <Text style={styles.sanctionText}>SANCTION CAP: ₹ 25 LAKHS</Text>
              </View>
            </View>
          </View>
        </SafeAreaView>
      </View>

      {/* WHITE CARD CONTENT */}
      <View style={styles.whiteCardContainer}>
        <View style={styles.cardHandle} />

        <ScrollView
          showsVerticalScrollIndicator={false}
          bounces={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Text style={styles.sectionLabel}>LEND PARAMETERS</Text>
          <View style={styles.parameterList}>
            <View style={styles.paramItem}>
              <View style={[styles.pIconBox, { backgroundColor: '#EEF2FF' }]}>
                <Image source={require('../../assets/Customer/percent.png')} style={[styles.pIcon, { tintColor: '#3B82F6' }]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.pLabel}>INTEREST RATE</Text>
                <Text style={styles.pValue}>10.5% - 18% P.A.</Text>
              </View>
            </View>

            <View style={styles.paramItem}>
              <View style={[styles.pIconBox, { backgroundColor: '#F0FDF4' }]}>
                <Image source={require('../../assets/Customer/rupee-indian.png')} style={[styles.pIcon, { tintColor: '#22C55E' }]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.pLabel}>LEND LIMIT</Text>
                <Text style={styles.pValue}>UP TO ₹ 25 LAKHS</Text>
              </View>
            </View>

            <View style={styles.paramItem}>
              <View style={[styles.pIconBox, { backgroundColor: '#FAF5FF' }]}>
                <Image source={require('../../assets/Customer/calendar.png')} style={[styles.pIcon, { tintColor: '#A855F7' }]} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.pLabel}>TENURE RANGE</Text>
                <Text style={styles.pValue}>12 - 60 MONTHS</Text>
              </View>
            </View>
          </View>

          <Text style={styles.sectionLabel}>PRIME HANDSHAKE</Text>
          <View style={styles.eligibilityList}>
            <BulletItem text="Professionals aged 21 - 58 years" color="#3B82F6" />
            <BulletItem text="Income verified via digital banking" color="#3B82F6" />
            <BulletItem text="Zero physical document handover" color="#3B82F6" />
            <BulletItem text="Paperless Aadhaar-based e-KYC" color="#3B82F6" />
          </View>

          <View style={styles.securitySeal}>
            <Image source={require('../../assets/security.png')} style={styles.sealIcon} />
            <Text style={styles.sealText}>FINANCIAL DATA ENCRYPTED VIA RSA-4096</Text>
          </View>

          <View style={{ height: 120 }} />
        </ScrollView>
      </View>

      {/* FOOTER CTA */}
      <View style={styles.footer}>
        <TouchableOpacity style={styles.emiButton} activeOpacity={0.7}>
          <Image source={require('../../assets/Customer/calculater.png')} style={styles.emiIcon} />
          <Text style={styles.emiBtnText}>EMI CALC</Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.ctaButton}
          onPress={() => navigation.navigate('PersonalLoan1')}
        >
          <Text style={styles.ctaBtnText}>BEGIN JOURNEY</Text>
          <View style={styles.btnArrowCircle}>
            <Text style={styles.btnArrow}>→</Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  topSection: { backgroundColor: '#070B1E', paddingBottom: 30 },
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
    marginTop: 5,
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
  heroArea: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 25,
    marginTop: 35,
    gap: 20,
  },
  walletIconBox: {
    width: 70,
    height: 70,
    borderRadius: 22,
    backgroundColor: 'rgba(59, 130, 246, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  heroWalletIcon: { width: 32, height: 32, tintColor: '#3B82F6' },
  heroTitle: { color: '#FFFFFF', fontSize: 26, fontFamily: FONTS.bold, letterSpacing: 1 },
  sanctionBadge: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
    alignSelf: 'flex-start',
  },
  sanctionText: { color: '#3B82F6', fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 0.5 },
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
    marginBottom: 30,
  },
  scrollContent: { paddingHorizontal: 25 },
  sectionLabel: { color: '#64748B', fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 1.5, marginBottom: 20 },
  parameterList: { gap: 15, marginBottom: 40 },
  paramItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 18,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
  },
  pIconBox: { width: 48, height: 48, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  pIcon: { width: 20, height: 20 },
  pLabel: { color: '#94A3B8', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 1 },
  pValue: { color: '#0F172A', fontSize: 16, fontFamily: FONTS.bold, marginTop: 2 },
  eligibilityList: {
    backgroundColor: '#F8FAFC',
    borderRadius: 35,
    padding: 15,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  eligibilityNode: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 10 },
  nodeIconBox: { width: 44, height: 44, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  nodeIcon: { width: 18, height: 18 },
  nodeTextContent: { flex: 1 },
  nodeValue: { color: '#1E293B', fontSize: 14, fontFamily: FONTS.semiBold },
  securitySeal: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 40,
    opacity: 0.5,
  },
  sealIcon: { width: 14, height: 14, tintColor: '#64748B' },
  sealText: { color: '#64748B', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 1 },
  footer: {
    position: 'absolute',
    bottom: 0,
    width: width,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
    flexDirection: 'row',
    gap: 15,
  },
  emiButton: {
    flex: 1,
    height: 65,
    borderRadius: 22,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  emiIcon: { width: 18, height: 18, tintColor: '#64748B' },
  emiBtnText: { color: '#64748B', fontSize: 12, fontFamily: FONTS.bold, letterSpacing: 0.5 },
  ctaButton: {
    flex: 2.5,
    height: 65,
    borderRadius: 22,
    backgroundColor: '#3B82F6',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 10,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    gap: 15,
  },
  ctaBtnText: { color: '#FFFFFF', fontSize: 15, fontFamily: FONTS.bold, letterSpacing: 1.5 },
  btnArrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnArrow: { color: '#FFFFFF', fontSize: 18, fontFamily: FONTS.bold, marginTop: -2 },
});
