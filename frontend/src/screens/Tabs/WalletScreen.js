import React, { useState } from 'react';
import {
  View,
  Text,
  StatusBar,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
  Linking,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/colors';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL } from '../../constants/api';
import { useAuth } from '../../constants/AuthContext';

export default function WalletScreen({ navigation }) {
  const [selectedFilter, setSelectedFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [transactions, setTransactions] = useState([]);
  const [balance, setBalance] = useState(0);
  const [loading, setLoading] = useState(true);

  // Withdraw Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  const { userRole } = useAuth();

  useFocusEffect(
    React.useCallback(() => {
      fetchWalletData();
    }, [])
  );

  const fetchWalletData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('access_token');
      const response = await axios.get(`${BASE_URL}/wallet`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setTransactions(response.data.transactions);
        setBalance(response.data.available_liquidity);
      }
    } catch (e) {
      console.log('Wallet error', e);
      // Alert.alert('Error', 'Could not load wallet data.');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || isNaN(withdrawAmount) || Number(withdrawAmount) < 100) {
      Alert.alert('Invalid Amount', 'Please enter a valid amount (Min: ₹ 100).');
      return;
    }

    try {
      setWithdrawing(true);
      const token = await AsyncStorage.getItem('access_token');
      const response = await axios.post(`${BASE_URL}/wallet/withdraw`, {
        amount: Number(withdrawAmount)
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.data.success) {
        if (response.data.payout_url) {
          Alert.alert(
            'Payout Gateway Ready',
            'Your payout link is generated. Please complete the details on Razorpay to receive funds instantly.',
            [
              { text: 'CANCEL', style: 'cancel' },
              { text: 'CONTINUE TO GATEWAY', onPress: () => Linking.openURL(response.data.payout_url) }
            ]
          );
        } else {
          Alert.alert('Success', response.data.message);
        }

        setModalVisible(false);
        setWithdrawAmount('');
        fetchWalletData(); // Refresh list and balance
      }
    } catch (e) {
      console.log('Withdraw error', e?.response?.data || e);
      Alert.alert('Request Failed', e?.response?.data?.message || 'Withdrawal failed. Check bank details.');
    } finally {
      setWithdrawing(false);
    }
  };

  const handleDownload = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const downloadUrl = `${BASE_URL}/wallet/statement?token=${token}`;
      Linking.openURL(downloadUrl);
    } catch (e) {
      Alert.alert('Download Error', 'Could not initiate statement download.');
    }
  };

  const filteredTx = transactions.filter(tx => {
    const matchesFilter = selectedFilter === 'ALL' || tx.type === selectedFilter;
    const matchesSearch = tx.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* DARK HEADER */}
        <View style={styles.darkHeader}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Text style={{ color: '#fff', fontSize: 20, fontWeight: 'bold' }}>‹</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{userRole === 'CUSTOMER' ? 'TRANSACTION LEDGER' : 'LEDGER TERMINAL'}</Text>
            <TouchableOpacity style={styles.downloadBtn} onPress={handleDownload}>
              <Image source={require('../../assets/download.png')} style={styles.downloadIcon} />
            </TouchableOpacity>
          </View>

          <View style={styles.balanceSection}>
            <View style={[styles.balanceCard, userRole === 'CUSTOMER' && { width: '100%' }]}>
              <Text style={styles.balanceLabel}>{userRole === 'CUSTOMER' ? 'CURRENT BALANCE' : 'AVAILABLE LIQUIDITY'}</Text>
              <Text style={styles.balanceAmount}>₹ {balance?.toLocaleString('en-IN')}.00</Text>
              <View style={styles.syncTag}>
                <View style={styles.pulseDot} />
                <Text style={styles.syncText}>SYNCED WITH ESCROW</Text>
              </View>
            </View>

            {userRole !== 'CUSTOMER' && (
              <TouchableOpacity style={styles.withdrawBtn} onPress={() => setModalVisible(true)}>
                <Text style={styles.withdrawText}>WITHDRAW TO BANK</Text>
                <Text style={styles.withdrawArrow}>›</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* WHITE CONTENT CARD */}
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.whiteCard}
        >
          <View style={styles.searchBar}>
            <Image source={require('../../assets/search.png')} style={styles.searchIcon} />
            <TextInput
              placeholder="Search ledger entries..."
              placeholderTextColor="#94A3B8"
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <View style={styles.filterRow}>
            {['ALL', 'CREDIT', 'DEBIT'].map(f => (
              <TouchableOpacity
                key={f}
                onPress={() => setSelectedFilter(f)}
                style={[styles.filterTab, selectedFilter === f && styles.filterTabActive]}
              >
                <Text style={[styles.filterTabText, selectedFilter === f && styles.filterTabTextActive]}>{f}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
            <Text style={styles.sectionTitle}>TRANSACTION LOGS</Text>

            {loading ? (
              <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />
            ) : filteredTx.length === 0 ? (
              <Text style={{ textAlign: 'center', color: '#94A3B8', marginTop: 20 }}>No transactions found.</Text>
            ) : (
              filteredTx.map((tx) => (
                <View key={tx.id} style={styles.txItem}>
                  <View style={[styles.txIconBg, { backgroundColor: tx.type === 'CREDIT' ? '#F0FDF4' : '#FFF1F2' }]}>
                    <Image
                      source={require('../../assets/rupee-indian.png')}
                      style={[styles.txIcon, { tintColor: tx.type === 'CREDIT' ? '#10B981' : '#F43F5E' }]}
                    />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.txTitle}>{tx.title}</Text>
                    <Text style={styles.txSub}>{tx.date} • {tx.time}</Text>
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.txAmount, { color: tx.type === 'CREDIT' ? '#10B981' : '#F43F5E' }]}>
                      {tx.type === 'CREDIT' ? '+' : '-'}₹ {Number(tx.amount).toLocaleString('en-IN')}
                    </Text>
                    <View style={styles.statusBadge}>
                      <Text style={styles.statusText}>{tx.status}</Text>
                    </View>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        </KeyboardAvoidingView>

        {/* WITHDRAW MODAL */}
        <Modal visible={modalVisible} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Withdraw Funds</Text>
              <Text style={styles.modalSub}>Enter amount to transfer to your bank account.</Text>

              <View style={styles.inputContainer}>
                <Text style={styles.currencyPrefix}>₹</Text>
                <TextInput
                  style={styles.amountInput}
                  placeholder="0.00"
                  placeholderTextColor="#CBD5E1"
                  keyboardType="numeric"
                  value={withdrawAmount}
                  onChangeText={setWithdrawAmount}
                  autoFocus
                />
              </View>

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)} disabled={withdrawing}>
                  <Text style={styles.cancelBtnText}>CANCEL</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.confirmBtn} onPress={handleWithdraw} disabled={withdrawing}>
                  {withdrawing ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.confirmBtnText}>CONFIRM WITHDRAWAL</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  darkHeader: { paddingHorizontal: 25, paddingBottom: 25 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 15 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  headerTitle: { color: '#FFF', fontSize: 18, fontFamily: 'Poppins-Bold' },
  downloadBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  downloadIcon: { width: 18, height: 18, tintColor: COLORS.primary },
  balanceSection: { marginTop: 10 },
  balanceCard: { backgroundColor: '#1E293B', borderRadius: 24, padding: 25, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  balanceLabel: { color: '#94A3B8', fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1.5 },
  balanceAmount: { color: '#FFF', fontSize: 32, fontFamily: 'Poppins-Bold', marginVertical: 5 },
  syncTag: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 5 },
  pulseDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981' },
  syncText: { color: '#10B981', fontSize: 9, fontFamily: 'Poppins-Bold' },
  withdrawBtn: { backgroundColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 56, borderRadius: 18, marginTop: 15, gap: 10 },
  withdrawText: { color: '#FFF', fontSize: 13, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  withdrawArrow: { color: '#FFF', fontSize: 20, fontFamily: 'Poppins-Bold' },
  whiteCard: { flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, paddingHorizontal: 25, paddingTop: 30 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 18, paddingHorizontal: 15, height: 50, borderWidth: 1, borderColor: '#F1F5F9' },
  searchIcon: { width: 18, height: 18, tintColor: '#94A3B8', marginRight: 10 },
  searchInput: { flex: 1, color: COLORS.darkText, fontFamily: 'Poppins-Medium', fontSize: 14 },
  filterRow: { flexDirection: 'row', gap: 10, marginVertical: 25 },
  filterTab: { paddingHorizontal: 20, paddingVertical: 8, borderRadius: 12, backgroundColor: '#F1F5F9' },
  filterTabActive: { backgroundColor: COLORS.primary },
  filterTabText: { color: '#64748B', fontSize: 12, fontFamily: 'Poppins-Bold' },
  filterTabTextActive: { color: '#FFF' },
  sectionTitle: { color: '#94A3B8', fontSize: 11, fontFamily: 'Poppins-Bold', letterSpacing: 1.5, marginBottom: 20 },
  txItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 15 },
  txIconBg: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  txIcon: { width: 18, height: 18 },
  txTitle: { color: COLORS.darkText, fontSize: 14, fontFamily: 'Poppins-Bold' },
  txSub: { color: '#94A3B8', fontSize: 11, fontFamily: 'Poppins-Medium' },
  txAmount: { fontSize: 16, fontFamily: 'Poppins-Bold' },
  statusBadge: { backgroundColor: '#F8FAFC', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, marginTop: 4 },
  statusText: { color: '#64748B', fontSize: 9, fontFamily: 'Poppins-Bold' },
  // Modal Styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#FFF', borderTopLeftRadius: 32, borderTopRightRadius: 32, padding: 30 },
  modalTitle: { color: '#0F172A', fontSize: 22, fontFamily: 'Poppins-Bold' },
  modalSub: { color: '#64748B', fontSize: 14, fontFamily: 'Poppins-Medium', marginTop: 5, marginBottom: 25 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: 2, borderBottomColor: '#E2E8F0', paddingBottom: 10 },
  currencyPrefix: { fontSize: 32, fontFamily: 'Poppins-SemiBold', color: '#0F172A', marginRight: 10 },
  amountInput: { flex: 1, fontSize: 32, fontFamily: 'Poppins-SemiBold', color: '#0F172A', padding: 0 },
  modalButtons: { flexDirection: 'row', gap: 15, marginTop: 40, marginBottom: 20 },
  cancelBtn: { flex: 1, height: 56, borderRadius: 16, backgroundColor: '#F1F5F9', justifyContent: 'center', alignItems: 'center' },
  cancelBtnText: { color: '#64748B', fontSize: 14, fontFamily: 'Poppins-Bold' },
  confirmBtn: { flex: 2, height: 56, borderRadius: 16, backgroundColor: COLORS.primary, justifyContent: 'center', alignItems: 'center' },
  confirmBtnText: { color: '#FFF', fontSize: 14, fontFamily: 'Poppins-Bold' },
});