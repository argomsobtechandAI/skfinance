import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FONTS } from '../../constants/fonts';

const { width } = Dimensions.get('window');

const STEPS = [
  { id: 1, label: 'SUBMITTED' },
  { id: 2, label: 'REVIEW' },
  { id: 3, label: 'APPROVED' },
  { id: 4, label: 'DISBURSED' },
];

export default function PersonalLoanStatus({ navigation, route }) {
  const { item } = route?.params ?? {};

  const createdAt = item?.created_at;
  const tenure = item?.tenure;
  const loanAmount = item?.loan_amount;
  const status = item?.status || 'PENDING';

  const currentStep = 1;

  const formatDate = (isoDate) => {
    if (!isoDate) return '--/--/----';
    const date = new Date(isoDate);
    return date.toLocaleDateString('en-GB');
  };

  const tenureInMonths = Number(tenure) * 12;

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
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • TERMINAL STATUS</Text>
            </View>
            <Text style={styles.identityCode}>REF: FT-P-{Math.floor(100000 + Math.random() * 900000)}</Text>
          </View>

          <View style={styles.screenHeader}>
            <TouchableOpacity onPress={() => navigation.navigate('Tabs', { screen: 'Loan' })} style={styles.backButton}>
              <Image source={require('../../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.headerTitle}>LOAN STATUS</Text>
              <Text style={styles.headerSubTitle}>SYNCHRONIZATION DONE</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </View>

      {/* WHITE CARD CONTENT */}
      <View style={styles.whiteCardContainer}>
        <View style={styles.cardHandle} />

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} bounces={false}>
          {/* TRACKING SECTION */}
          <View style={styles.trackingCard}>
            <View style={styles.stepsContainer}>
              {STEPS.map((step, index) => {
                const isActive = step.id <= currentStep;
                const isFirst = index === 0;
                const isLast = index === STEPS.length - 1;
                return (
                  <View key={step.id} style={styles.stepItem}>
                    {!isFirst && <View style={[styles.stepLine, isActive && styles.stepLineActive]} />}
                    <View style={[styles.stepDot, isActive && styles.stepDotActive]}>
                      {isActive && <Text style={styles.checkMark}>✓</Text>}
                    </View>
                    <Text style={[styles.stepLabel, isActive && styles.stepLabelActive]}>{step.label}</Text>
                  </View>
                );
              })}
            </View>

            <View style={styles.mainStatusRow}>
              <View style={styles.statusIconBg}>
                <Image source={require('../../assets/clock.png')} style={styles.statusIcon} />
              </View>
              <View>
                <Text style={styles.statusLabel}>CURRENT STATUS</Text>
                <Text style={styles.statusValue}>{status.toUpperCase()}</Text>
              </View>
            </View>
          </View>

          {/* PAYLOAD SECTION */}
          <Text style={styles.sectionTitle}>APPLICATION PARAMETERS</Text>
          <View style={styles.payloadGrid}>
            <View style={styles.payloadBox}>
              <Text style={styles.payloadKey}>SANCTIONED CAP</Text>
              <Text style={styles.payloadValue}>₹ {loanAmount?.toLocaleString('en-IN')}</Text>
            </View>
            <View style={styles.payloadBox}>
              <Text style={styles.payloadKey}>TENURE NODE</Text>
              <Text style={styles.payloadValue}>{tenureInMonths} Months</Text>
            </View>
          </View>

          {/* AUDIT LOG SECTION */}
          <Text style={styles.sectionTitle}>AUDIT LOGS</Text>
          <View style={styles.auditLogCard}>
            <View style={styles.auditItem}>
              <View style={styles.auditIndicator} />
              <View style={{ flex: 1 }}>
                <Text style={styles.auditAction}>DRAFT GENERATED</Text>
                <Text style={styles.auditDetail}>Application initialized via Digital Node</Text>
              </View>
              <Text style={styles.auditDate}>{formatDate(createdAt)}</Text>
            </View>
          </View>

          <View style={{ height: 120 }} />
        </ScrollView>
      </View>

      {/* FOOTER CTA */}
      <View style={styles.footer}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.homeBtn}
          onPress={() => navigation.navigate('Tabs', { screen: 'Home' })}
        >
          <Text style={styles.homeBtnText}>RETURN TO DASHBOARD</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  topSection: { backgroundColor: '#070B1E', paddingBottom: 25 },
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
  scrollContent: { paddingHorizontal: 25, paddingTop: 10 },
  trackingCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 30,
    padding: 22,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  stepsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
    paddingHorizontal: 5,
  },
  stepItem: { alignItems: 'center', flex: 1, position: 'relative' },
  stepLine: {
    position: 'absolute',
    top: 10,
    left: -width / 8,
    right: width / 8,
    height: 2,
    backgroundColor: '#E2E8F0',
    zIndex: 0,
  },
  stepLineActive: { backgroundColor: '#3B82F6' },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  stepDotActive: { backgroundColor: '#3B82F6', borderColor: '#3B82F6' },
  checkMark: { color: '#FFFFFF', fontSize: 10, fontWeight: 'bold' },
  stepLabel: { color: '#94A3B8', fontSize: 8, fontFamily: FONTS.bold, marginTop: 8, letterSpacing: 0.5 },
  stepLabelActive: { color: '#3B82F6' },
  mainStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 15,
    gap: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  statusIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#EFF6FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusIcon: { width: 18, height: 18, tintColor: '#3B82F6' },
  statusLabel: { color: '#64748B', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 1 },
  statusValue: { color: '#0F172A', fontSize: 16, fontFamily: FONTS.bold, marginTop: 2 },
  sectionTitle: { color: '#0F172A', fontSize: 11, fontFamily: FONTS.bold, letterSpacing: 1, marginBottom: 15, marginTop: 10 },
  payloadGrid: { flexDirection: 'row', gap: 12, marginBottom: 25 },
  payloadBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  payloadKey: { color: '#94A3B8', fontSize: 9, fontFamily: FONTS.bold, marginBottom: 6 },
  payloadValue: { color: '#0F172A', fontSize: 16, fontFamily: FONTS.bold },
  auditLogCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  auditItem: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  auditIndicator: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3B82F6' },
  auditAction: { color: '#0F172A', fontSize: 13, fontFamily: FONTS.bold },
  auditDetail: { color: '#64748B', fontSize: 10, fontFamily: FONTS.medium, marginTop: 2 },
  auditDate: { color: '#94A3B8', fontSize: 10, fontFamily: FONTS.bold },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
  },
  homeBtn: {
    height: 65,
    borderRadius: 22,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  homeBtnText: { color: '#0F172A', fontSize: 14, fontFamily: FONTS.bold, letterSpacing: 1 },
});
