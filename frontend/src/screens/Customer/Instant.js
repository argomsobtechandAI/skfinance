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

export default function Instant({ navigation }) {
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
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • ELIGIBILITY NODE</Text>
            </View>
            <Text style={styles.identityCode}>GATEWAY: 01</Text>
          </View>

          <View style={styles.screenHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image source={require('../../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>EXPRESS HUB</Text>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.heroArea}>
            <View style={styles.flashIconBox}>
              <Image source={require('../../assets/Customer/thunder.png')} style={styles.heroFlashIcon} />
            </View>
            <View>
              <Text style={styles.heroTitle}>INSTANT YIELD</Text>
              <View style={styles.limitBadge}>
                <Text style={styles.limitText}>PRE-APPROVED: ₹ 1.5L</Text>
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
          <Text style={styles.sectionLabel}>YIELD PARAMETERS</Text>
          <View style={styles.parameterGrid}>
            <View style={styles.paramCard}>
              <View style={styles.paramIconBg}>
                <Image source={require('../../assets/rupee-indian.png')} style={styles.paramIconImg} />
              </View>
              <Text style={styles.paramLabel}>LIMIT CAP</Text>
              <Text style={styles.paramValue}>₹ 1.5L</Text>
            </View>

            <View style={styles.paramCard}>
              <View style={[styles.paramIconBg, { backgroundColor: '#FFF7ED' }]}>
                <Image source={require('../../assets/clock.png')} style={[styles.paramIconImg, { tintColor: '#F59E0B' }]} />
              </View>
              <Text style={styles.paramLabel}>FINALITY</Text>
              <Text style={styles.paramValue}>3-12 MO.</Text>
            </View>
          </View>

          <Text style={styles.sectionLabel}>ELIGIBILITY HANDSHAKE</Text>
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

          <View style={{ height: 100 }} />
        </ScrollView>
      </View>

      {/* FOOTER CTA */}
      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.ctaButton}
          onPress={() => navigation.navigate('Instant1')}
        >
          <Text style={styles.ctaBtnText}>AUTHORIZE PROTOCOL</Text>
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
  flashIconBox: {
    width: 70,
    height: 70,
    borderRadius: 22,
    backgroundColor: '#F59E0B',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 15,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 15,
  },
  heroFlashIcon: { width: 32, height: 32, tintColor: '#FFFFFF' },
  heroTitle: { color: '#FFFFFF', fontSize: 26, fontFamily: FONTS.bold, letterSpacing: 1 },
  limitBadge: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    marginTop: 6,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
    alignSelf: 'flex-start',
  },
  limitText: { color: '#F59E0B', fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 0.5 },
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
  parameterGrid: { flexDirection: 'row', gap: 15, marginBottom: 40 },
  paramCard: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 22,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
  },
  paramIconBg: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#EEF2FF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  paramIconImg: { width: 18, height: 18, tintColor: '#3B82F6' },
  paramLabel: { color: '#94A3B8', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 1 },
  paramValue: { color: '#0F172A', fontSize: 17, fontFamily: FONTS.bold, marginTop: 4 },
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
  },
  ctaButton: {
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