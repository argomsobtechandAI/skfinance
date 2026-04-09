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

export default function PersonalLoan3({ navigation, route }) {
  const { personalLoan1Data, personalLoan2Data } = route.params || {};
  const [step, setStep] = useState(0);

  // Identity Node State
  const [legalName, setLegalName] = useState('');
  const [panNumber, setPanNumber] = useState('');
  const [currentCity, setCurrentCity] = useState(personalLoan1Data?.city || '');

  // Financial Node State
  const [employment, setEmployment] = useState(personalLoan1Data?.employment || 'SALARIED');
  const [employerIdentity, setEmployerIdentity] = useState(personalLoan1Data?.employerName || '');
  const [netYield, setNetYield] = useState(personalLoan1Data?.monthlyYield || '');
  const [currentEmis, setCurrentEmis] = useState(personalLoan1Data?.existingEmis || '');

  const nextStep = () => {
    if (step === 0) {
      if (!legalName.trim() || !panNumber.trim() || !currentCity.trim()) {
        Alert.alert('Missing Details', 'Please fill in all Identity Node details.');
        return;
      }
      setStep(step + 1);
    }
  };

  const handleFinalSubmit = () => {
    if (!employerIdentity.trim() || !netYield.trim() || !currentEmis.trim()) {
      Alert.alert('Missing Details', 'Please fill in all Financial Node details.');
      return;
    }

    const finalData = {
      employment_status: employment,
      employer_name: employerIdentity,
      monthly_income: netYield,
      existing_emis: currentEmis,
      city: personalLoan1Data?.city || currentCity,
      loan_amount: personalLoan2Data?.amount,
      tenure: personalLoan2Data?.tenure,
      interest_rate: 12.5,
      customer_name: legalName,
      pan_number: panNumber,
      current_city: currentCity,
      mobile_number: '9999999999',
    };

    navigation.navigate('PersonalLoanKyc', {
      applicationData: finalData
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
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • DATA CLUSTER</Text>
            </View>
            <Text style={styles.identityCode}>STEP 03/04</Text>
          </View>

          <View style={styles.screenHeader}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image source={require('../../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <View style={{ alignItems: 'center' }}>
              <Text style={styles.headerTitle}>{step === 0 ? 'IDENTITY NODE' : 'FINANCIAL NODE'}</Text>
              <Text style={styles.headerSubTitle}>PROTOCOL HANDSHAKE</Text>
            </View>
            <View style={{ width: 40 }} />
          </View>

          <View style={styles.progressTrackWrapper}>
            <View style={styles.progressTrack}>
              <View style={[styles.progressPoint, step >= 0 && styles.progressPointActive]} />
              <View style={[styles.progressPoint, step >= 1 && styles.progressPointActive]} />
            </View>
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
          {step === 0 ? (
            <View style={styles.nodeForm}>
              <View style={styles.nodeIndicator}>
                <View style={styles.nodeIconBg}>
                  <Image source={require('../../assets/person.png')} style={styles.nodeIcon} />
                </View>
                <Text style={styles.nodeLabel}>LEGAL IDENTITY PARAMETERS</Text>
              </View>

              <Text style={styles.fieldLabel}>LEGAL FULL NAME</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.inputIconBg}>
                  <Image source={require('../../assets/person.png')} style={styles.inputIcon} />
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="Full Identity Name"
                  placeholderTextColor="#94A3B8"
                  value={legalName}
                  onChangeText={setLegalName}
                />
              </View>

              <Text style={styles.fieldLabel}>PAN SIGNATURE CODE</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.inputIconBg}>
                  <Image source={require('../../assets/security.png')} style={styles.inputIcon} />
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="ABCDE1234F"
                  placeholderTextColor="#94A3B8"
                  value={panNumber}
                  onChangeText={setPanNumber}
                  autoCapitalize="characters"
                  maxLength={10}
                />
              </View>

              <Text style={styles.fieldLabel}>CURRENT CITY NODE</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.inputIconBg}>
                  <Image source={require('../../assets/location.png')} style={styles.inputIcon} />
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="Select City"
                  placeholderTextColor="#94A3B8"
                  value={currentCity}
                  onChangeText={setCurrentCity}
                />
              </View>
            </View>
          ) : (
            <View style={styles.nodeForm}>
              <View style={styles.nodeIndicator}>
                <View style={styles.nodeIconBg}>
                  <Image source={require('../../assets/security.png')} style={styles.nodeIcon} />
                </View>
                <Text style={styles.nodeLabel}>INCOME PARAMETERS NODE</Text>
              </View>

              <Text style={styles.fieldLabel}>WORK LOGIC</Text>
              <View style={styles.tabContainer}>
                <TouchableOpacity
                  style={[styles.tab, employment === 'SALARIED' && styles.tabActive]}
                  onPress={() => setEmployment('SALARIED')}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.tabText, employment === 'SALARIED' && styles.tabTextActive]}>SALARIED</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.tab, employment === 'SELF-EMPLOYED' && styles.tabActive]}
                  onPress={() => setEmployment('SELF-EMPLOYED')}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.tabText, employment === 'SELF-EMPLOYED' && styles.tabTextActive]}>SELF-EMPLOYED</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.fieldLabel}>EMPLOYER IDENTITY</Text>
              <View style={styles.inputWrapper}>
                <View style={styles.inputIconBg}>
                  <Image source={require('../../assets/security.png')} style={styles.inputIcon} />
                </View>
                <TextInput
                  style={styles.textInput}
                  placeholder="Legal Entity"
                  placeholderTextColor="#94A3B8"
                  value={employerIdentity}
                  onChangeText={setEmployerIdentity}
                />
              </View>

              <View style={{ flexDirection: 'row', gap: 15 }}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.fieldLabel}>NET YIELD</Text>
                  <View style={styles.inputWrapper}>
                    <View style={styles.inputIconBg}>
                      <Image source={require('../../assets/rupee-indian.png')} style={styles.inputIcon} />
                    </View>
                    <TextInput
                      style={styles.textInput}
                      placeholder="0"
                      placeholderTextColor="#94A3B8"
                      keyboardType="numeric"
                      value={netYield}
                      onChangeText={setNetYield}
                    />
                  </View>
                </View>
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
                      keyboardType="numeric"
                      value={currentEmis}
                      onChangeText={setCurrentEmis}
                    />
                  </View>
                </View>
              </View>
            </View>
          )}

          {step === 0 ? (
            <TouchableOpacity
              style={styles.nextButton}
              onPress={nextStep}
              activeOpacity={0.9}
            >
              <Text style={styles.nextBtnText}>FETCH INCOME NODE</Text>
              <View style={styles.btnArrowCircle}>
                <Text style={styles.btnArrow}>→</Text>
              </View>
            </TouchableOpacity>
          ) : (
            <View style={styles.footerRow}>
              <TouchableOpacity
                style={styles.backTab}
                onPress={() => setStep(0)}
                activeOpacity={0.7}
              >
                <Text style={styles.backTabText}>BACK</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleFinalSubmit}
                activeOpacity={0.9}
              >
                <Text style={styles.submitBtnText}>INITIALIZE KYC</Text>
                <View style={styles.btnArrowCircle}>
                  <Text style={styles.btnArrow}>→</Text>
                </View>
              </TouchableOpacity>
            </View>
          )}

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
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
  progressTrackWrapper: {
    paddingHorizontal: 40,
    marginTop: 25,
    marginBottom: 10,
  },
  progressTrack: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 2,
    flexDirection: 'row',
    gap: 10,
  },
  progressPoint: {
    flex: 1,
    height: 4,
    backgroundColor: 'transparent',
    borderRadius: 2,
  },
  progressPointActive: {
    backgroundColor: '#3B82F6',
  },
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
  nodeForm: { marginTop: 10 },
  nodeIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 15,
  },
  nodeIconBg: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F0F9FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  nodeIcon: { width: 18, height: 18, tintColor: '#0085FF' },
  nodeLabel: { color: '#0F172A', fontSize: 13, fontFamily: FONTS.bold, letterSpacing: 0.5 },
  fieldLabel: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: FONTS.bold,
    letterSpacing: 1.5,
    marginBottom: 12,
    marginTop: 25,
    marginLeft: 5,
  },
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 18,
    padding: 6,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  tab: { flex: 1, height: 48, justifyContent: 'center', alignItems: 'center', borderRadius: 14 },
  tabActive: {
    backgroundColor: '#FFFFFF',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  tabText: { color: '#94A3B8', fontSize: 12, fontFamily: FONTS.bold },
  tabTextActive: { color: '#3B82F6' },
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
  footerRow: { flexDirection: 'row', gap: 15, marginTop: 40 },
  backTab: {
    flex: 1,
    height: 65,
    borderRadius: 22,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  backTabText: { color: '#64748B', fontSize: 13, fontFamily: FONTS.bold, letterSpacing: 1 },
  submitButton: {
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
  submitBtnText: { color: '#FFFFFF', fontSize: 14, fontFamily: FONTS.bold, letterSpacing: 1 },
});
