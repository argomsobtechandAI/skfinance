import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
  PermissionsAndroid,
  Alert,
  TextInput,
  ActivityIndicator,
  Modal,
} from 'react-native';
import COLORS from '../constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { validateDocument } from '../utils/documentValidator';

export default function CreateLoan2({ navigation, route }) {
  const { loanType = 'CAR LOAN', loanColor = '#10B981', editItem = null } = route?.params || {};

  const [documents, setDocuments] = useState({
    pan_image: editItem?.documents?.pan_image ? { uri: editItem.documents.pan_image } : null,
    aadhaar_front_image: editItem?.documents?.aadhaar_front_image ? { uri: editItem.documents.aadhaar_front_image } : null,
    aadhaar_back_image: editItem?.documents?.aadhaar_back_image ? { uri: editItem.documents.aadhaar_back_image } : null,
    bank_statement: editItem?.documents?.bank_statement ? { uri: editItem.documents.bank_statement } : null,
    selfie: editItem?.documents?.selfie ? { uri: editItem.documents.selfie } : null,
  });

  const [panNumber, setPanNumber] = useState(editItem ? (editItem.pan_number || '') : '');
  const [aadhaarNumber, setAadhaarNumber] = useState(editItem ? (editItem.aadhaar_number || '') : '');
  const [scanningKey, setScanningKey] = useState(null);

  React.useEffect(() => {
    if (editItem) {
      if (editItem.documents) {
        setDocuments({
          pan_image: editItem.documents.pan_image ? { uri: editItem.documents.pan_image } : null,
          aadhaar_front_image: editItem.documents.aadhaar_front_image ? { uri: editItem.documents.aadhaar_front_image } : null,
          aadhaar_back_image: editItem.documents.aadhaar_back_image ? { uri: editItem.documents.aadhaar_back_image } : null,
          bank_statement: editItem.documents.bank_statement ? { uri: editItem.documents.bank_statement } : null,
          selfie: editItem.documents.selfie ? { uri: editItem.documents.selfie } : null,
        });
      }
      setPanNumber(editItem.pan_number || '');
      setAadhaarNumber(editItem.aadhaar_number || '');
    }
  }, [editItem]);

  const docConfig = [
    { key: 'pan_image', title: 'PAN CARD', subtitle: 'MANDATORY ID PROOF' },
    { key: 'aadhaar_front_image', title: 'AADHAAR FRONT', subtitle: 'ADDRESS PROOF' },
    { key: 'aadhaar_back_image', title: 'AADHAAR BACK', subtitle: 'ADDRESS PROOF' },
    { key: 'bank_statement', title: 'BANK STATEMENT', subtitle: 'LATEST 6 MONTHS' },
    { key: 'selfie', title: 'LIVE SELFIE', subtitle: 'USER VERIFICATION' },
  ];

  const processAndValidate = async (key, asset) => {
    setScanningKey(key);
    try {
      const result = await validateDocument(key, asset.uri);

      if (!result.valid) {
        setScanningKey(null);
        Alert.alert('Invalid Document', result.message);
        return;
      }

      // Document is valid, save it
      setDocuments(prev => ({ ...prev, [key]: asset }));

      // Auto-fill PAN / Aadhaar numbers from OCR
      if (result.panNumber) {
        setPanNumber(result.panNumber);
      }
      if (result.aadhaarNumber) {
        setAadhaarNumber(result.aadhaarNumber);
      }
    } catch (error) {
      console.log('Validation Error:', error);
      Alert.alert('Scan Error', 'Could not validate the document. Please try again with a clearer image.');
    } finally {
      setScanningKey(null);
    }
  };

  const handleCapture = async (key) => {
    Alert.alert('Upload Document', 'Choose an option', [
      {
        text: 'Take Photo',
        onPress: async () => {
          if (Platform.OS === 'android') {
            try {
              const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
              if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                Alert.alert('Permission Denied', 'Camera permission is required to take photos.');
                return;
              }
            } catch (err) {
              console.warn(err);
            }
          }
          launchCamera({
            mediaType: 'photo',
            quality: 0.7,
            cameraType: key === 'selfie' ? 'front' : 'back'
          }, (response) => {
            if (response.didCancel) return;
            if (response.errorCode) {
              Alert.alert('Camera Error', response.errorMessage || response.errorCode);
              return;
            }
            if (response.assets && response.assets.length > 0) {
              processAndValidate(key, response.assets[0]);
            }
          });
        }
      },
      {
        text: 'Choose from Gallery',
        onPress: () => {
          launchImageLibrary({ mediaType: 'photo', quality: 0.7 }, (response) => {
            if (response.didCancel) return;
            if (response.errorCode) {
              Alert.alert('Gallery Error', response.errorMessage || response.errorCode);
              return;
            }
            if (response.assets && response.assets.length > 0) {
              processAndValidate(key, response.assets[0]);
            }
          });
        }
      },
      { text: 'Cancel', style: 'cancel' }
    ]);
  };

  const handleNext = () => {
    // VALIDATION
    if (!documents.pan_image || !documents.aadhaar_front_image || !documents.aadhaar_back_image) {
      Alert.alert('Missing Evidence', 'Mandatory identity proof (PAN & Aadhaar) must be authenticated in the vault.');
      return;
    }

    navigation.navigate('CreateLoan3', {
      ...route.params,
      documents,
      panNumber,
      aadhaarNumber,
      editItem
    });
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* DARK HEADER */}
        <View style={styles.darkHeader}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Image source={require('../assets/back.png')} style={styles.backIcon} />
          </TouchableOpacity>
          <View style={styles.titleWrapper}>
            <Text style={styles.headerTitle}>DOCUMENT VAULT</Text>
            <Text style={styles.headerSub}>{loanType}</Text>
          </View>
          <View style={styles.stepBadge}>
            <Text style={styles.stepText}>STEP 3 OF 4</Text>
          </View>
        </View>

        {/* WHITE CONTENT CARD */}
        <View style={styles.whiteCard}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <View style={styles.infoSection}>
              <Text style={styles.mainTitle}>Verification Flow</Text>
              <Text style={styles.mainSub}>Please upload all mandatory documents</Text>
            </View>

            <View style={styles.docList}>
              {docConfig.map((doc) => (
                <View key={doc.key} style={styles.docCard}>
                  <View style={styles.docInfo}>
                    <View style={[styles.iconBg, documents[doc.key] && styles.iconBgDone]}>
                      {documents[doc.key] ? (
                        <Image source={{ uri: documents[doc.key].uri }} style={styles.previewImg} />
                      ) : (
                        <Image source={require('../assets/camera.png')} style={styles.docIcon} />
                      )}
                    </View>
                    <View>
                      <Text style={styles.docTitle}>{doc.title}</Text>
                      <Text style={styles.docSubtitle}>{doc.subtitle}</Text>
                    </View>
                  </View>

                  {scanningKey === doc.key ? (
                    <View style={styles.scanningBadge}>
                      <ActivityIndicator color="#6366F1" size="small" />
                      <Text style={styles.scanningText}>VERIFYING</Text>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.uploadBtn, documents[doc.key] && styles.uploadedBtn]}
                      onPress={() => handleCapture(doc.key)}
                    >
                      <Text style={[styles.uploadBtnText, documents[doc.key] && styles.uploadedText]}>
                        {documents[doc.key] ? '✓ VERIFIED' : 'UPLOAD'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>

            {/* OCR Auto-filled Fields */}
            {panNumber ? (
              <View style={styles.ocrBox}>
                <Text style={styles.ocrLabel}>VERIFIED PAN NUMBER</Text>
                <TextInput
                  style={styles.ocrInput}
                  value={panNumber}
                  onChangeText={setPanNumber}
                  placeholder="ABCDE1234F"
                  placeholderTextColor="#94A3B8"
                  autoCapitalize="characters"
                />
              </View>
            ) : null}

            {aadhaarNumber ? (
              <View style={styles.ocrBox}>
                <Text style={styles.ocrLabel}>VERIFIED AADHAAR NUMBER</Text>
                <TextInput
                  style={styles.ocrInput}
                  value={aadhaarNumber}
                  onChangeText={setAadhaarNumber}
                  placeholder="0000 0000 0000"
                  placeholderTextColor="#94A3B8"
                  keyboardType="numeric"
                />
              </View>
            ) : null}

            <TouchableOpacity
              onPress={handleNext}
              style={styles.submitBtn}
            >
              <Text style={styles.submitBtnText}>REVIEW & SUBMIT</Text>
              <Image source={require('../assets/next.png')} style={styles.btnArrow} />
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Scanning Modal */}
        <Modal visible={!!scanningKey} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.scanModal}>
              <ActivityIndicator color="#6366F1" size="large" />
              <Text style={styles.scanModalTitle}>Verifying Document</Text>
              <Text style={styles.scanModalSub}>Scanning & validating your document...</Text>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  darkHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { width: 20, height: 20, tintColor: '#FFF' },
  titleWrapper: { flex: 1, marginLeft: 10 },
  headerTitle: { color: '#FFF', fontSize: 16, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  headerSub: { color: '#64748B', fontSize: 10, fontFamily: 'Poppins-Medium', marginTop: -2 },
  stepBadge: { backgroundColor: '#1E293B', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8 },
  stepText: { color: '#FFF', fontSize: 10, fontFamily: 'Poppins-Bold' },
  whiteCard: { flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, marginTop: 10 },
  scrollContent: { paddingHorizontal: 25, paddingBottom: 40, paddingTop: 30 },
  infoSection: { marginBottom: 25 },
  mainTitle: { color: '#0F172A', fontSize: 22, fontFamily: 'Poppins-Bold' },
  mainSub: { color: '#94A3B8', fontSize: 14, fontFamily: 'Poppins-Medium', marginTop: 4 },
  docList: { marginBottom: 20 },
  docCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 25,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9'
  },
  docInfo: { flexDirection: 'row', alignItems: 'center', gap: 15, flex: 1 },
  iconBg: { width: 50, height: 50, borderRadius: 15, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', elevation: 1, overflow: 'hidden' },
  iconBgDone: { backgroundColor: '#DCFCE7', borderWidth: 1, borderColor: '#BBF7D0' },
  previewImg: { width: '100%', height: '100%', resizeMode: 'cover' },
  docIcon: { width: 22, height: 22, tintColor: '#CBD5E1' },
  docTitle: { color: '#1E293B', fontSize: 15, fontFamily: 'Poppins-Bold' },
  docSubtitle: { color: '#94A3B8', fontSize: 11, fontFamily: 'Poppins-Medium' },
  uploadBtn: { paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10, borderWidth: 1, borderColor: '#6366F1' },
  uploadBtnText: { color: '#6366F1', fontSize: 11, fontFamily: 'Poppins-Bold' },
  uploadedBtn: { backgroundColor: '#22C55E', borderColor: '#22C55E' },
  uploadedText: { color: '#FFF' },
  scanningBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#EEF2FF', borderRadius: 10 },
  scanningText: { color: '#6366F1', fontSize: 9, fontFamily: 'Poppins-Bold' },
  ocrBox: {
    backgroundColor: '#F8FAFC',
    borderRadius: 22,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E0E7FF',
  },
  ocrLabel: { color: '#6366F1', fontSize: 9, fontFamily: 'Poppins-Bold', letterSpacing: 1, marginBottom: 8 },
  ocrInput: { color: '#0F172A', fontSize: 15, fontFamily: 'Poppins-Bold', padding: 0 },
  submitBtn: {
    flexDirection: 'row',
    paddingVertical: 20,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#EF4444',
    elevation: 8,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    marginTop: 10,
  },
  submitBtnText: { color: '#FFF', fontSize: 14, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  btnArrow: { width: 14, height: 14, tintColor: '#FFF', marginLeft: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
  scanModal: {
    width: '75%',
    backgroundColor: '#FFF',
    borderRadius: 30,
    padding: 35,
    alignItems: 'center',
    elevation: 20,
  },
  scanModalTitle: { color: '#0F172A', fontSize: 16, fontFamily: 'Poppins-Bold', marginTop: 20 },
  scanModalSub: { color: '#94A3B8', fontSize: 12, fontFamily: 'Poppins-Medium', marginTop: 5, textAlign: 'center' },
});