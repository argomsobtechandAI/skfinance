import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Modal,
} from 'react-native';
import COLORS from '../constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { submitLoanApplication, updateLoanApplication } from '../api/loan';

export default function CreateLoan3({ navigation, route }) {
  const {
    loanType = 'PERSONAL LOAN',
    loanColor = '#3B82F6',
    documents,
    rcDocuments,
    step1Data,
    vehicleData,
    rcScannedData,
    panNumber,
    aadhaarNumber,
    editItem = null
  } = route?.params || {};

  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const fullPayload = {
        customer_name: step1Data?.customerName,
        mobile_number: step1Data?.mobileNumber,
        city: step1Data?.city,
        monthly_yield: step1Data?.monthlyYield,
        loan_type: loanType.toLowerCase(),
        vehicle_make: vehicleData?.makeBrand,
        vehicle_model: vehicleData?.modelNode,
        mfg_year: vehicleData?.mfgYear || rcScannedData?.mfgYear,
        fuel_type: vehicleData?.fuelProtocol,
        asset_value: vehicleData?.assetValue,
        pan_number: panNumber,
        aadhaar_number: aadhaarNumber,
        documents,
        rc_documents: rcDocuments,
        status: editItem?.status || 'OPEN'
      };

      if (editItem) {
        await updateLoanApplication(editItem.id, fullPayload);
      } else {
        await submitLoanApplication(fullPayload);
      }

      setLoading(false);
      setShowSuccess(true);
    } catch (error) {
      setLoading(false);
      // Parse the actual error message from the API
      let errorMsg = 'Something went wrong during handshake.';
      if (error?.message) {
        errorMsg = error.message;
      }
      if (error?.errors) {
        // Laravel validation errors: { errors: { field: ["msg1", "msg2"] } }
        const allErrors = Object.values(error.errors).flat().join('\n');
        if (allErrors) errorMsg = allErrors;
      }
      console.log('🔴 Full Submit Error:', JSON.stringify(error));
      alert('SYNC FAILED: ' + errorMsg);
    }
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
            <Text style={styles.headerTitle}>PAYLOAD REVIEW</Text>
            <Text style={styles.headerSub}>PROTOCOL ACTIVE</Text>
          </View>
          <View style={styles.stepBadge}>
            <Text style={styles.stepText}>STEP 5 OF 5</Text>
          </View>
        </View>

        {/* WHITE CONTENT CARD */}
        <View style={styles.whiteCard}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {/* READY FOR REVIEW SECTION */}
            <View style={styles.readySection}>
              <View style={styles.readyCircle}>
                <Image source={require('../assets/security.png')} style={styles.readyIcon} />
              </View>
              <Text style={styles.readyTitle}>READY FOR REVIEW</Text>
              <View style={styles.handshakeRow}>
                <Image source={require('../assets/security.png')} style={styles.handshakeIcon} />
                <Text style={styles.handshakeText}>HANDSHAKE PROTOCOL ACTIVE</Text>
              </View>
            </View>

            {/* PROTOCOL INFO CARD */}
            <View style={styles.infoCard}>
              <View style={styles.infoCardHeader}>
                <View style={styles.protocolIconBox}>
                  <Image source={require('../assets/Customer/wallet.png')} style={styles.protocolIcon} />
                </View>
                <View>
                  <Text style={styles.protocolName}>{step1Data?.customerName || 'CUSTOMER_ID_NULL'}</Text>
                  <Text style={styles.protocolType}>{loanType} PROTOCOL</Text>
                </View>
              </View>
              <View style={styles.divider} />
              <View style={styles.metaRow}>
                <View>
                  <Text style={styles.metaLabel}>SYNC DATE</Text>
                  <Text style={styles.metaValue}>{new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.metaLabel}>TARGET NODE</Text>
                  <Text style={styles.metaValue}>{step1Data?.city?.toUpperCase() || 'NODE_NULL'}</Text>
                </View>
              </View>
            </View>

            {/* PAYLOAD HUB */}
            <View style={styles.hubSection}>
              <View style={styles.hubHeader}>
                <Text style={styles.hubTitle}>PAYLOAD HUB</Text>
                <TouchableOpacity><Text style={styles.editBtnText}>EDIT PACKET</Text></TouchableOpacity>
              </View>

              <View style={styles.hubList}>
                <NodeRow
                  label="IDENTITY NODE"
                  count={panNumber && aadhaarNumber ? '2/2' : '0/2'}
                  success={!!(panNumber && aadhaarNumber)}
                />
                <NodeRow
                  label="FINANCIAL NODE"
                  count={step1Data?.monthlyYield ? '1/1' : '0/1'}
                  success={!!step1Data?.monthlyYield}
                />
                <NodeRow
                  label="VEHICLE NODE"
                  count={vehicleData || rcScannedData ? '1/1' : '0/1'}
                  success={!!(vehicleData || rcScannedData)}
                  isLast
                />
              </View>
            </View>

            {/* TERMINAL ACTION CARD */}
            <View style={styles.actionCard}>
              <View style={styles.actionHeader}>
                <Image source={require('../assets/thunder.png')} style={styles.actionIcon} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.actionTitle}>NEXT TERMINAL ACTION</Text>
                  <Text style={styles.actionSub}>ALL IDENTITY AND FINANCIAL NODES SYNCED. AUTHORIZE SUBMISSION TO CREDIT ENGINE.</Text>
                </View>
              </View>

              <TouchableOpacity
                onPress={handleSubmit}
                style={styles.submitBtn}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Text style={styles.submitBtnText}>{editItem ? 'UPDATE PAYLOAD SYNC' : 'AUTHORIZE PAYLOAD SYNC'}</Text>
                    <Image source={require('../assets/next.png')} style={styles.btnArrow} />
                  </>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* SUCCESS MODAL */}
        <Modal visible={showSuccess} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.successBox}>
              <View style={styles.successIconCircle}>
                <Image source={require('../assets/check-mark.png')} style={styles.successIcon} />
              </View>
              <Text style={styles.successTitle}>PAYLOAD AUTHORIZED</Text>
              <Text style={styles.successDesc}>The lead node has been successfully synced with the central credit engine. Session terminated securely.</Text>

              <TouchableOpacity
                style={styles.closeBtn}
                onPress={() => {
                  setShowSuccess(false);
                  navigation.navigate('Tabs', { screen: 'Home' });
                }}
              >
                <Text style={styles.closeBtnText}>TERMINATE SESSION</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </>
  );
}

const NodeRow = ({ label, count, success, isLast }) => (
  <View style={[styles.nodeRow, isLast && { borderBottomWidth: 0 }]}>
    <View style={styles.nodeLeft}>
      <View style={styles.nodeIconBg}>
        <Image source={require('../assets/card.png')} style={styles.nodeIcon} />
      </View>
      <Text style={styles.nodeLabel}>{label}</Text>
    </View>
    <View style={styles.nodeRight}>
      <Text style={[styles.nodeCount, { color: success ? '#10B981' : '#F59E0B' }]}>{count}</Text>
      <View style={[styles.checkRing, { borderColor: success ? '#10B981' : '#F59E0B' }]}>
        <Image source={require('../assets/security.png')} style={[styles.checkSmall, { tintColor: success ? '#10B981' : '#F59E0B' }]} />
      </View>
    </View>
  </View>
);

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
  readySection: { alignItems: 'center', marginBottom: 30 },
  readyCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9' },
  readyIcon: { width: 30, height: 30, tintColor: '#3B82F6' },
  readyTitle: { color: '#0F172A', fontSize: 24, fontFamily: 'Poppins-Bold', marginTop: 15 },
  handshakeRow: { flexDirection: 'row', alignItems: 'center', marginTop: 8 },
  handshakeIcon: { width: 14, height: 14, tintColor: '#94A3B8', marginRight: 8 },
  handshakeText: { color: '#94A3B8', fontSize: 11, fontFamily: 'Poppins-Bold', letterSpacing: 0.5 },
  infoCard: { backgroundColor: '#F8FAFC', borderRadius: 30, padding: 25, marginBottom: 30, borderWidth: 1, borderColor: '#F1F5F9' },
  infoCardHeader: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  protocolIconBox: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', elevation: 1 },
  protocolIcon: { width: 24, height: 24, tintColor: '#3B82F6' },
  protocolName: { color: '#1E293B', fontSize: 18, fontFamily: 'Poppins-Bold' },
  protocolType: { color: '#94A3B8', fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1, marginTop: 2 },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 20 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between' },
  metaLabel: { color: '#94A3B8', fontSize: 9, fontFamily: 'Poppins-Bold', letterSpacing: 1, marginBottom: 5 },
  metaValue: { color: '#1E293B', fontSize: 15, fontFamily: 'Poppins-Bold' },
  hubSection: { marginBottom: 30 },
  hubHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15, paddingHorizontal: 5 },
  hubTitle: { color: '#94A3B8', fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  editBtnText: { color: '#3B82F6', fontSize: 11, fontFamily: 'Poppins-Bold', textDecorationLine: 'underline' },
  hubList: { backgroundColor: '#F8FAFC', borderRadius: 25, borderWidth: 1, borderColor: '#F1F5F9', overflow: 'hidden' },
  nodeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  nodeLeft: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  nodeIconBg: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', elevation: 1 },
  nodeIcon: { width: 18, height: 18, tintColor: '#CBD5E1' },
  nodeLabel: { color: '#1E293B', fontSize: 14, fontFamily: 'Poppins-Bold' },
  nodeRight: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nodeCount: { fontSize: 14, fontFamily: 'Poppins-Bold' },
  checkRing: { width: 28, height: 28, borderRadius: 14, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  checkSmall: { width: 12, height: 12 },
  actionCard: { backgroundColor: '#F8FAFC', borderRadius: 30, padding: 25, borderWidth: 1, borderColor: '#3B82F630' },
  actionHeader: { flexDirection: 'row', gap: 15, marginBottom: 25 },
  actionIcon: { width: 22, height: 22, tintColor: '#3B82F6', marginTop: 4 },
  actionTitle: { color: '#1E293B', fontSize: 14, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  actionSub: { color: '#94A3B8', fontSize: 10, fontFamily: 'Poppins-Bold', lineHeight: 16, marginTop: 5 },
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
    shadowRadius: 10
  },
  submitBtnText: { color: '#FFF', fontSize: 14, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  btnArrow: { width: 14, height: 14, tintColor: '#FFF', marginLeft: 10 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(7, 11, 30, 0.9)', justifyContent: 'center', alignItems: 'center', padding: 30 },
  successBox: { backgroundColor: '#FFF', borderRadius: 40, padding: 35, alignItems: 'center', width: '100%', elevation: 20 },
  successIconCircle: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#F0FDF4', justifyContent: 'center', alignItems: 'center', marginBottom: 25, borderWidth: 2, borderColor: '#10B981' },
  successIcon: { width: 45, height: 45, tintColor: '#10B981' },
  successTitle: { color: '#0F172A', fontSize: 22, fontFamily: 'Poppins-Bold', textAlign: 'center' },
  successDesc: { color: '#64748B', fontSize: 13, fontFamily: 'Poppins-Medium', textAlign: 'center', marginTop: 12, lineHeight: 20 },
  closeBtn: { backgroundColor: '#EF4444', paddingVertical: 18, paddingHorizontal: 40, borderRadius: 20, marginTop: 30, width: '100%', alignItems: 'center' },
  closeBtnText: { color: '#FFF', fontSize: 14, fontFamily: 'Poppins-Bold', letterSpacing: 1 }
});