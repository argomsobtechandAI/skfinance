import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Alert,
  TextInput,
  ActivityIndicator,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/colors';
import { FONTS } from '../../constants/fonts';
import { submitPersonalLoan } from '../../api/loan';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { validateDocument } from '../../utils/documentValidator';

const { width } = Dimensions.get('window');

const DOCS = [
  { key: 'pan', title: 'PAN CARD', subtitle: 'Authorized Card Scan' },
  { key: 'aadhaarFront', title: 'AADHAAR FRONT', subtitle: 'Primary Identity Sync' },
  { key: 'aadhaarBack', title: 'AADHAAR BACK', subtitle: 'Domicile Confirmation' },
  { key: 'bank', title: 'BANK STATEMENT', subtitle: 'Financial Snapshot' },
];

export default function InstantKyc({ navigation, route }) {
  const { mobile, income, city, loan_type } = route.params || {};
  const [completed, setCompleted] = useState({});
  const [documents, setDocuments] = useState({});
  const [panNumber, setPanNumber] = useState('');
  const [aadhaarNumber, setAadhaarNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);

  /* ---------------- OCR HELPERS ---------------- */

  const extractPanNumber = text => {
    const match = text.match(/[A-Z]{5}[0-9]{4}[A-Z]/);
    return match ? match[0] : '';
  };

  const extractAadhaarNumber = text => {
    const spaced = text.match(/\b\d{4}\s\d{4}\s\d{4}\b/);
    if (spaced) return spaced[0].replace(/\s/g, '');
    const plain = text.match(/\b\d{12}\b/);
    return plain ? plain[0] : '';
  };

  /* ---------------- IMAGE PICK + OCR ---------------- */

  const processImage = async (response, key) => {
    if (!response.assets?.length) return;

    const asset = response.assets[0];

    try {
      setScanning(true);

      // Use our central validator to check if it's the right document
      const validatorKey = key === 'bank' ? 'bankingproof' : key.toLowerCase();
      const validation = await validateDocument(validatorKey, asset.uri);

      if (!validation.valid) {
        Alert.alert('Invalid Document', validation.message);
        return;
      }

      // If valid, set it
      setDocuments(prev => ({ ...prev, [key]: asset }));
      setCompleted(prev => ({ ...prev, [key]: true }));

      // Extract specific numbers if needed
      if (key === 'pan' || key === 'aadhaarFront') {
        const result = await TextRecognition.recognize(asset.uri);
        const text = (result.text || "").toUpperCase();

        if (key === 'pan') {
          const pan = extractPanNumber(text);
          if (pan) setPanNumber(pan);
        }

        if (key === 'aadhaarFront') {
          const aadhaar = extractAadhaarNumber(text);
          if (aadhaar) setAadhaarNumber(aadhaar);
        }
      }
    } catch (e) {
      console.log('Validation/OCR error:', e);
      Alert.alert('Scan Error', 'Could not verify the document. Please try again with a clearer photo.');
    } finally {
      setScanning(false);
    }
  };

  const pickDocument = key => {
    Alert.alert('Upload Document', 'Choose option', [
      {
        text: 'Camera',
        onPress: () => launchCamera({ mediaType: 'photo' }, r => processImage(r, key)),
      },
      {
        text: 'Gallery',
        onPress: () => launchImageLibrary({ mediaType: 'photo' }, r => processImage(r, key)),
      },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  /* ---------------- PROGRESS ---------------- */

  const completedCount = Object.values(completed).filter(Boolean).length;
  const progress = Math.round((completedCount / DOCS.length) * 100);

  /* ---------------- SUBMIT ---------------- */

  const submitInstantLoan = async () => {
    if (!panNumber || panNumber.length !== 10) {
      Alert.alert('Validation Error', 'Please enter a valid 10-character PAN number.');
      return;
    }

    if (!aadhaarNumber || aadhaarNumber.length !== 12) {
      Alert.alert('Validation Error', 'Please enter a valid 12-digit Aadhaar number.');
      return;
    }

    if (completedCount < DOCS.length) {
      Alert.alert('Incomplete', 'Please upload all required documents');
      return;
    }

    try {
      setLoading(true);

      const payload = {
        mobile_number: mobile,
        monthly_income: income,
        city: city,
        current_city: city,
        loan_amount: '50000',
        tenure: '12',
        employment_status: 'SALARIED',
        employer_name: 'N/A',
        existing_emis: '0',
        customer_name: 'Applicant',
        pan_number: panNumber,
        aadhaar_number: aadhaarNumber,
        loan_type: 'instant',
        pan_image: documents.pan,
        aadhaar_front_image: documents.aadhaarFront,
        aadhaar_back_image: documents.aadhaarBack,
        bank_statement: documents.bank,
      };

      console.log('📡 Submitting Instant Loan:', payload);
      const response = await submitPersonalLoan(payload);

      if (response && response.application) {
        navigation.replace('InstantFinal', {
          loanData: response.application
        });
      } else {
        Alert.alert('Error', 'Unexpected response format');
      }

    } catch (error) {
      console.error('❌ ERROR:', error);
      Alert.alert('Error', error.response?.data?.error || error.message || 'Something went wrong');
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
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • SECURE KYC</Text>
            </View>
            <Text style={styles.identityCode}>TYPE: SCAN</Text>
          </View>

          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image source={require('../../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>INSTANT KYC</Text>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </View>

      {/* WHITE CARD CONTENT */}
      <View style={styles.whiteCard}>
        <View style={styles.cardHandle} />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* PROGRESS */}
          <View style={styles.progressSection}>
            <View style={styles.progressInfo}>
              <Text style={styles.progressLabel}>VERIFICATION PROGRESS</Text>
              <Text style={styles.progressCount}>{completedCount}/{DOCS.length}</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
            </View>

            {scanning && (
              <View style={{ marginBottom: 15, alignItems: 'center', backgroundColor: '#EFF6FF', padding: 10, borderRadius: 15 }}>
                <ActivityIndicator color="#3B82F6" size="small" />
                <Text style={{ fontSize: 10, color: '#3B82F6', marginTop: 5, fontFamily: FONTS.bold }}>AI SCANNING & VERIFYING...</Text>
              </View>
            )}
          </View>

          {/* DOCUMENT LIST */}
          {DOCS.map(item => {
            const isDone = completed[item.key];
            return (
              <View key={item.key} style={styles.itemWrapper}>
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => pickDocument(item.key)}
                  style={[styles.docCard, isDone && styles.docCardDone]}
                >
                  <View style={[styles.docIconBox, { backgroundColor: isDone ? '#F0FDF4' : '#F8FAFC' }]}>
                    <Image
                      source={require('../../assets/document.png')}
                      style={[styles.docIcon, { tintColor: isDone ? '#22C55E' : '#3B82F6' }]}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={[styles.docTitle, isDone && styles.docTitleDone]}>{item.title}</Text>
                    <Text style={styles.docSubtitle}>{item.subtitle}</Text>
                  </View>

                  <View style={styles.actionWrap}>
                    {isDone ? (
                      <View style={styles.successBadge}>
                        <Text style={styles.checkIcon}>✓</Text>
                      </View>
                    ) : (
                      <View style={styles.uploadBtn}>
                        <Image source={require('../../assets/upload.png')} style={styles.uploadImg} />
                      </View>
                    )}
                  </View>
                </TouchableOpacity>

                {/* OCR INPUTS if enabled */}
                {item.key === 'pan' && isDone && (
                  <View style={styles.ocrBox}>
                    <Text style={styles.ocrLabel}>PAN IDENTIFIER</Text>
                    <TextInput
                      style={styles.ocrInput}
                      value={panNumber}
                      onChangeText={t => setPanNumber(t.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                      autoCapitalize="characters"
                      placeholder="ABCDE1234F"
                      placeholderTextColor="#94A3B8"
                      maxLength={10}
                    />
                  </View>
                )}

                {item.key === 'aadhaarFront' && isDone && (
                  <View style={styles.ocrBox}>
                    <Text style={styles.ocrLabel}>AADHAAR IDENTIFIER</Text>
                    <TextInput
                      style={styles.ocrInput}
                      value={aadhaarNumber}
                      onChangeText={t => setAadhaarNumber(t.replace(/[^0-9]/g, ''))}
                      keyboardType="numeric"
                      placeholder="1234 5678 9012"
                      placeholderTextColor="#94A3B8"
                      maxLength={12}
                    />
                  </View>
                )}
              </View>
            );
          })}

          {/* Moved Button Inside ScrollView so it doesn't hide on keyboard */}
          <View style={{ marginTop: 20 }}>
            <TouchableOpacity
              style={[styles.ctaBtn, (completedCount < DOCS.length || loading) && styles.ctaDisabled]}
              onPress={submitInstantLoan}
              disabled={completedCount < DOCS.length || loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.ctaText}>
                    {completedCount === DOCS.length ? 'FINALIZE KYC' : 'UPLOAD ALL DOCS'}
                  </Text>
                  <View style={styles.ctaArrowCircle}>
                    <Text style={styles.ctaBtnArrow}>→</Text>
                  </View>
                </>
              )}
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B1E',
  },
  topSection: {
    backgroundColor: '#070B1E',
    paddingBottom: 20,
  },
  systemStatusBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  systemStatusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  shieldPulseWrap: { padding: 2 },
  systemIcon: { width: 12, height: 12, tintColor: '#3B82F6' },
  systemBrandText: { color: 'rgba(255,255,255,0.7)', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 0.8 },
  identityCode: { color: '#64748B', fontSize: 9, fontFamily: FONTS.bold },
  header: {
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
  headerTitle: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  whiteCard: {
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
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  progressSection: {
    backgroundColor: '#F8FAFC',
    borderRadius: 25,
    padding: 20,
    marginBottom: 25,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  progressInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressLabel: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: FONTS.bold,
    letterSpacing: 1,
  },
  progressCount: {
    color: '#3B82F6',
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#E2E8F0',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 4,
  },
  itemWrapper: {
    marginBottom: 15,
  },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 16,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
  },
  docCardDone: {
    borderColor: '#DCFCE7',
  },
  docIconBox: {
    width: 52,
    height: 52,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  docIcon: {
    width: 22,
    height: 22,
  },
  docTitle: {
    color: '#0F172A',
    fontSize: 15,
    fontFamily: FONTS.bold,
  },
  docTitleDone: {
    color: '#16A34A',
  },
  docSubtitle: {
    color: '#94A3B8',
    fontSize: 10,
    fontFamily: FONTS.bold,
    marginTop: 2,
    letterSpacing: 0.5,
  },
  actionWrap: {
    width: 40,
    alignItems: 'flex-end',
  },
  successBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#DCFCE7',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkIcon: {
    color: '#16A34A',
    fontSize: 16,
    fontWeight: '900',
  },
  uploadBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#F1F5F9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadImg: {
    width: 18,
    height: 18,
    tintColor: '#3B82F6',
  },
  ocrBox: {
    marginTop: -15,
    marginHorizontal: 15,
    backgroundColor: '#F8FAFC',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    padding: 20,
    paddingTop: 30,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderTopWidth: 0,
    zIndex: -1,
  },
  ocrLabel: {
    color: '#64748B',
    fontSize: 9,
    fontFamily: FONTS.bold,
    letterSpacing: 1,
    marginBottom: 8,
  },
  ocrInput: {
    color: '#0F172A',
    fontSize: 15,
    fontFamily: FONTS.bold,
    borderBottomWidth: 1,
    borderBottomColor: '#3B82F6',
    paddingVertical: 5,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    width: '100%',
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    backgroundColor: '#FFFFFF',
    paddingTop: 10,
  },
  ctaBtn: {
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
  ctaDisabled: {
    backgroundColor: '#E2E8F0',
    shadowOpacity: 0,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: FONTS.bold,
    letterSpacing: 1.5,
  },
  ctaArrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  ctaBtnArrow: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: FONTS.bold,
    marginTop: -2,
  },
});
