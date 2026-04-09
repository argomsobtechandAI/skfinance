import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import COLORS from '../../constants/colors';
import { FONTS } from '../../constants/fonts';

const { width, height } = Dimensions.get('window');

export default function PersonalLoan2({ navigation, route }) {
  const [amount, setAmount] = useState(500000);
  const [tenure, setTenure] = useState(3);
  const [rate, setRate] = useState(12.5);

  const tenureOptions = [
    { label: '1Y', value: 1, rate: 14.5 },
    { label: '2Y', value: 2, rate: 13.5 },
    { label: '3Y', value: 3, rate: 12.5 },
    { label: '4Y', value: 4, rate: 11.5 },
    { label: '5Y', value: 5, rate: 10.5 },
  ];

  const calculateEMI = (p, r, t) => {
    const monthlyRate = r / (12 * 100);
    const months = t * 12;
    const emi = (p * monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1);
    return Math.round(emi);
  };

  const calculateTotalInterest = (emi, p, t) => {
    return (emi * t * 12) - p;
  };

  const currentEmi = calculateEMI(amount, rate, tenure);
  const totalInterest = calculateTotalInterest(currentEmi, amount, tenure);

  const handleTenureChange = (opt) => {
    setTenure(opt.value);
    setRate(opt.rate);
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
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • PLANNING NODE</Text>
            </View>
            <Text style={styles.identityCode}>STEP 02/04</Text>
          </View>

          <View style={styles.screenHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image source={require('../../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.headerTitle}>EMI PLANNER</Text>
              <Text style={styles.headerSubTitle}>INTEREST TUNING</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </View>

      {/* WHITE CARD CONTENT */}
      <View style={styles.whiteCardContainer}>
        <View style={styles.cardHandle} />

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false} bounces={false}>
          <View style={styles.emiHighlightCard}>
            <Text style={styles.offerBadge}>✦ PRE-APPROVED OFFER</Text>
            <Text style={styles.emiValue}>₹ {currentEmi.toLocaleString('en-IN')}</Text>
            <Text style={styles.emiLabel}>ESTIMATED MONTHLY EMI</Text>

            <View style={styles.cardDivider} />

            <View style={styles.metaRow}>
              <View>
                <Text style={styles.metaLabel}>YIELD TIER</Text>
                <Text style={styles.metaValueBlue}>{rate}% p.a.</Text>
              </View>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.metaLabel}>TOTAL INTEREST</Text>
                <Text style={styles.metaValueOrange}>₹ {totalInterest.toLocaleString('en-IN')}</Text>
              </View>
            </View>
          </View>

          <View style={styles.controlSection}>
            <View style={styles.labelRow}>
              <Text style={styles.controlLabel}>CAPITAL REQUIREMENT</Text>
              <View style={styles.maxBadge}>
                <Text style={styles.maxText}>MAX 25L NODE</Text>
              </View>
            </View>
            <Text style={styles.amountDisplay}>₹ {amount.toLocaleString('en-IN')}</Text>
            <Slider
              style={styles.slider}
              minimumValue={100000}
              maximumValue={2500000}
              step={50000}
              minimumTrackTintColor="#3B82F6"
              maximumTrackTintColor="#F1F5F9"
              thumbTintColor="#3B82F6"
              value={amount}
              onValueChange={setAmount}
            />

            <Text style={styles.controlLabel}>TENURE PROTOCOL</Text>
            <View style={styles.tenureGrid}>
              {tenureOptions.map((opt) => (
                <TouchableOpacity
                  key={opt.value}
                  style={[styles.tenureOption, tenure === opt.value && styles.tenureActive]}
                  onPress={() => handleTenureChange(opt)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.tenureText, tenure === opt.value && styles.tenureTextActive]}>{opt.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.labelRow}>
              <Text style={styles.controlLabel}>YIELD SENSITIVITY</Text>
              <Text style={styles.rateDisplay}>{rate}%</Text>
            </View>
            <Slider
              style={styles.slider}
              minimumValue={10}
              maximumValue={20}
              step={0.5}
              minimumTrackTintColor="#3B82F6"
              maximumTrackTintColor="#F1F5F9"
              thumbTintColor="#3B82F6"
              value={rate}
              onValueChange={setRate}
            />
          </View>

          <View style={styles.nodeAlert}>
            <Image source={require('../../assets/security.png')} style={styles.alertIcon} />
            <Text style={styles.alertText}>
              Final sanction parameters determined post KYC and bureau handshake in next node.
            </Text>
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.applyButton}
            onPress={() => navigation.navigate('PersonalLoan3', {
              personalLoan1Data: route.params?.personalLoan1Data,
              personalLoan2Data: { amount, tenure, rate, emi: currentEmi }
            })}
          >
            <Text style={styles.applyBtnText}>SYNC PLAN & APPLY</Text>
            <View style={styles.btnArrowCircle}>
              <Text style={styles.btnArrow}>→</Text>
            </View>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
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
  emiHighlightCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 35,
    padding: 25,
    marginBottom: 35,
    elevation: 15,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.15,
    shadowRadius: 25,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  offerBadge: {
    color: '#3B82F6',
    fontSize: 9,
    fontFamily: FONTS.bold,
    letterSpacing: 1.5,
    textAlign: 'center',
    marginBottom: 15,
  },
  emiValue: {
    color: '#0F172A',
    fontSize: 42,
    fontFamily: FONTS.bold,
    textAlign: 'center',
  },
  emiLabel: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: FONTS.bold,
    textAlign: 'center',
    marginTop: 5,
    letterSpacing: 0.5,
  },
  cardDivider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginVertical: 20,
  },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metaLabel: { color: '#94A3B8', fontSize: 9, fontFamily: FONTS.bold, marginBottom: 5, letterSpacing: 0.5 },
  metaValueBlue: { color: '#3B82F6', fontSize: 17, fontFamily: FONTS.bold },
  metaValueOrange: { color: '#F59E0B', fontSize: 17, fontFamily: FONTS.bold },
  controlSection: { gap: 20 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  controlLabel: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: FONTS.bold,
    letterSpacing: 1.5,
  },
  maxBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  maxText: { color: '#3B82F6', fontSize: 9, fontFamily: FONTS.bold },
  amountDisplay: { color: '#0F172A', fontSize: 32, fontFamily: FONTS.bold, marginTop: 5 },
  slider: { width: '100%', height: 40 },
  tenureGrid: { flexDirection: 'row', gap: 10, marginTop: 5 },
  tenureOption: {
    flex: 1,
    height: 54,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  tenureActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
    elevation: 4,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  tenureText: { color: '#94A3B8', fontSize: 14, fontFamily: FONTS.bold },
  tenureTextActive: { color: '#FFFFFF' },
  rateDisplay: { color: '#3B82F6', fontSize: 20, fontFamily: FONTS.bold },
  nodeAlert: {
    flexDirection: 'row',
    gap: 15,
    marginTop: 40,
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 15,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  alertIcon: { width: 18, height: 18, tintColor: '#3B82F6' },
  alertText: { color: '#64748B', fontSize: 11, fontFamily: FONTS.medium, flex: 1, lineHeight: 18 },
  footer: {
    position: 'absolute',
    bottom: 0,
    width: width,
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
  },
  applyButton: {
    marginTop: 40,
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
  applyBtnText: { color: '#FFFFFF', fontSize: 15, fontFamily: FONTS.bold, letterSpacing: 1.5 },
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
