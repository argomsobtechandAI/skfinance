import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image,
  ScrollView,
  TextInput,
  Alert,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/colors';
import { FONTS } from '../../constants/fonts';

const { width, height } = Dimensions.get('window');

export default function PersonalLoan1({ navigation }) {
  const [employment, setEmployment] = useState('SALARIED');
  const [monthlyYield, setMonthlyYield] = useState('');
  const [employerName, setEmployerName] = useState('');
  const [existingEmis, setExistingEmis] = useState('');
  const [city, setCity] = useState('');

  const EmploymentTab = ({ label }) => {
    const active = employment === label;
    return (
      <TouchableOpacity
        onPress={() => setEmployment(label)}
        style={[styles.tab, active && styles.activeTab]}
        activeOpacity={0.8}
      >
        <Text style={[styles.tabText, active && styles.activeTabText]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  const handleNext = () => {
    if (!monthlyYield.trim() || !employerName.trim() || !existingEmis.trim() || !city.trim()) {
      Alert.alert('Missing Input', 'Please fill all fields to establish eligibility.');
      return;
    }
    navigation.navigate('PersonalLoan2', {
      personalLoan1Data: { employment, monthlyYield, employerName, existingEmis, city }
    });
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
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • ESTABLISHMENT NODE</Text>
            </View>
            <Text style={styles.identityCode}>STEP 01/04</Text>
          </View>

          <View style={styles.screenHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image source={require('../../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.headerTitle}>PROFILE SETUP</Text>
              <Text style={styles.headerSubTitle}>ELIGIBILITY HANDSHAKE</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </View>

      {/* WHITE CARD CONTENT */}
      <View style={styles.whiteCardContainer}>
        <View style={styles.cardHandle} />

        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.infoBanner}>
            <View style={styles.infoIconCircle}>
              <Image source={require('../../assets/check-mark.png')} style={styles.infoIcon} />
            </View>
            <Text style={styles.infoText}>Soft check enabled. No bureau impact detected.</Text>
          </View>

          <View style={styles.formSection}>
            <Text style={styles.fieldLabel}>EMPLOYMENT TYPE</Text>
            <View style={styles.tabContainer}>
              <EmploymentTab label="SALARIED" />
              <EmploymentTab label="SELF-EMPLOYED" />
            </View>

            <Text style={styles.fieldLabel}>MONTHLY YIELD (INR)</Text>
            <View style={styles.inputWrapper}>
              <View style={styles.inputIconBg}>
                <Image source={require('../../assets/rupee-indian.png')} style={styles.inputIcon} />
              </View>
              <TextInput
                style={styles.textInput}
                placeholder="0"
                placeholderTextColor="#94A3B8"
                keyboardType="number-pad"
                value={monthlyYield}
                onChangeText={setMonthlyYield}
              />
            </View>

            <Text style={styles.fieldLabel}>EMPLOYER NAME / IDENTITY</Text>
            <View style={styles.inputWrapper}>
              <View style={styles.inputIconBg}>
                <Image source={require('../../assets/security.png')} style={styles.inputIcon} />
              </View>
              <TextInput
                style={styles.textInput}
                placeholder="Legal Corporate Identity"
                placeholderTextColor="#94A3B8"
                value={employerName}
                onChangeText={setEmployerName}
              />
            </View>

            <View style={{ flexDirection: 'row', gap: 15 }}>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>EXISTING EMIS</Text>
                <View style={styles.inputWrapper}>
                  <View style={styles.inputIconBg}>
                    <Image source={require('../../assets/card.png')} style={styles.inputIcon} />
                  </View>
                  <TextInput
                    style={styles.textInput}
                    placeholder="0"
                    placeholderTextColor="#94A3B8"
                    keyboardType="number-pad"
                    value={existingEmis}
                    onChangeText={setExistingEmis}
                  />
                </View>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.fieldLabel}>CITY NODE</Text>
                <View style={styles.inputWrapper}>
                  <View style={styles.inputIconBg}>
                    <Image source={require('../../assets/location.png')} style={styles.inputIcon} />
                  </View>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Mumbai"
                    placeholderTextColor="#94A3B8"
                    value={city}
                    onChangeText={setCity}
                  />
                </View>
              </View>
            </View>
          </View>

          <TouchableOpacity
            style={styles.nextButton}
            onPress={handleNext}
            activeOpacity={0.9}
          >
            <Text style={styles.nextBtnText}>ESTABLISH ELIGIBILITY</Text>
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
  scrollContent: { paddingHorizontal: 22, paddingTop: 10 },
  infoBanner: {
    backgroundColor: '#F0F9FF',
    borderRadius: 20,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  infoIconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
  },
  infoIcon: { width: 14, height: 14, tintColor: '#FFFFFF' },
  infoText: { color: '#0369A1', fontSize: 12, fontFamily: FONTS.semiBold, flex: 1 },
  formSection: { marginTop: 10 },
  fieldLabel: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: FONTS.bold,
    letterSpacing: 1.5,
    marginBottom: 12,
    marginTop: 25,
    marginLeft: 5,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 18,
    padding: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tab: { flex: 1, height: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 14 },
  activeTab: {
    backgroundColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  tabText: { color: '#94A3B8', fontSize: 12, fontFamily: FONTS.bold },
  activeTabText: { color: '#3B82F6' },
  inputWrapper: {
    height: 65,
    backgroundColor: '#F8FAFC',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
  },
  inputIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },
  inputIcon: { width: 18, height: 18, tintColor: '#3B82F6' },
  textInput: { flex: 1, color: '#0F172A', fontSize: 15, fontFamily: FONTS.bold },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
  },
  nextButton: {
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
  nextBtnText: { color: '#FFFFFF', fontSize: 15, fontFamily: FONTS.bold, letterSpacing: 1.5 },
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
