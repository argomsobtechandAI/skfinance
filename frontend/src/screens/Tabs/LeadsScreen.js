// LeadsScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
  ScrollView,
  TextInput,
  FlatList,
  Alert,
  ActivityIndicator,
  RefreshControl,
  KeyboardAvoidingView,
  Platform
} from 'react-native';
import COLORS from '../../constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getMyLeads, submitLoanApplication } from '../../api/loan'; // Using existing client
import client from '../../api/client';
import { useNavigation } from '@react-navigation/native';

export default function LeadsScreen() {
  const navigation = useNavigation();
  const leadsFilters = ['ALL', 'OPEN', 'PENDING', 'APPROVED', 'REJECTED'];
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [leads, setLeads] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadLeads = async () => {
    try {
      setLoading(true);
      const data = await getMyLeads();
      setLeads(data.data || []);
    } catch (error) {
      console.error('❌ Failed to load leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadLeads();
    setRefreshing(false);
  };

  useEffect(() => {
    loadLeads();
  }, []);

  const handleDelete = (id) => {
    Alert.alert(
      'TERMINATE LEAD',
      'Are you sure you want to permanently delete this payload node?',
      [
        { text: 'CANCEL', style: 'cancel' },
        {
          text: 'DELETE',
          style: 'destructive',
          onPress: async () => {
            try {
              await client.delete(`/leads/${id}`);
              loadLeads();
            } catch (err) {
              Alert.alert('Error', 'Failed to delete lead');
            }
          }
        }
      ]
    );
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case 'OPEN': return { bg: '#EEF2FF', text: '#4F46E5', ring: '#4F46E530' };
      case 'PENDING': return { bg: '#FFFBEB', text: '#D97706', ring: '#D9770630' };
      case 'APPROVED': return { bg: '#F0FDF4', text: '#10B981', ring: '#10B98130' };
      case 'REJECTED': return { bg: '#FFF1F2', text: '#F43F5E', ring: '#F43F5E30' };
      default: return { bg: '#F8FAFC', text: '#94A3B8', ring: '#CBD5E1' };
    }
  };

  const filteredLeads = leads.filter(item => {
    const matchesFilter = activeFilter === 'ALL' || item.status === activeFilter;
    const matchesSearch = item.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id?.toString().includes(searchQuery);
    return matchesFilter && matchesSearch;
  });

  const renderLeadItem = ({ item }) => {
    const status = getStatusStyle(item.status);
    return (
      <View style={styles.loanCard}>
        <View style={styles.cardTop}>
          <View style={styles.cliInfo}>
            <View style={[styles.statusRing, { borderColor: status.ring }]}>
              <Text style={[styles.statusLetter, { color: status.text }]}>{item.customer_name?.charAt(0)}</Text>
            </View>
            <View>
              <Text style={styles.appId}>APP ID: #{item.id}</Text>
              <Text style={styles.clientName}>{item.customer_name}</Text>
              <Text style={styles.loanType}>{item.loan_type?.toUpperCase()}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
            <Text style={[styles.statusText, { color: status.text }]}>{item.status}</Text>
          </View>
        </View>

        <View style={styles.cardBottom}>
          <View style={styles.detailBox}>
            <Text style={styles.detailLabel}>MOBILE NODE</Text>
            <Text style={styles.detailValue}>{item.mobile_number}</Text>
          </View>
          <View style={styles.detailBox}>
            <Text style={styles.detailLabel}>MONTHLY YIELD</Text>
            <Text style={styles.detailValue}>₹{item.monthly_yield || '0'}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <View style={styles.actionRow}>
          <Text style={styles.dateText}>{new Date(item.created_at).toLocaleDateString('en-GB')}</Text>
          <View style={styles.btnGroup}>
            <TouchableOpacity onPress={() => navigation.navigate('CreateLoan', { editItem: item, loanType: item.loan_type?.toUpperCase() })} style={styles.actionBtn}>
              <Image source={require('../../assets/edit.png')} style={[styles.actionIcon, { tintColor: '#3B82F6' }]} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.actionBtn}>
              <Image source={require('../../assets/lock.png')} style={[styles.actionIcon, { tintColor: '#EF4444' }]} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* DARK HEADER */}
        <View style={styles.darkHeader}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>LEAD CONSOLE</Text>
              <Text style={styles.headerSub}>OPERATIONAL INTELLIGENCE</Text>
            </View>
            <View style={styles.activePill}>
              <View style={styles.pulseDot} />
              <Text style={styles.activeText}>{leads.length} NODES</Text>
            </View>
          </View>

          <View style={styles.searchBar}>
            <Image source={require('../../assets/search.png')} style={styles.searchIcon} />
            <TextInput
              placeholder="Filter by Client/ID..."
              placeholderTextColor="rgba(255,255,255,0.4)"
              style={styles.searchInput}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.filterScroll}
            contentContainerStyle={{ paddingRight: 20 }}
          >
            {leadsFilters.map(filter => (
              <TouchableOpacity
                key={filter}
                onPress={() => setActiveFilter(filter)}
                style={[styles.filterTab, activeFilter === filter && styles.filterTabActive]}
              >
                <Text style={[styles.filterTabText, activeFilter === filter && styles.filterTabTextActive]}>{filter}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* WHITE CONTENT CARD */}
        <View style={styles.whiteCard}>
          <FlatList
            data={filteredLeads}
            renderItem={renderLeadItem}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingBottom: 100 }}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />}
            ListEmptyComponent={
              loading ? <ActivityIndicator color="#3B82F6" style={{ marginTop: 50 }} /> :
                <View style={styles.emptyBox}>
                  <Image source={require('../../assets/clipboard.png')} style={styles.emptyIcon} />
                  <Text style={styles.emptyText}>ZERO PAYLOAD MATCHED</Text>
                </View>
            }
          />
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  darkHeader: { paddingHorizontal: 25, paddingBottom: 20 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 15 },
  headerTitle: { color: '#FFF', fontSize: 22, fontFamily: 'Poppins-Bold' },
  headerSub: { color: '#3B82F6', fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1.5, marginTop: -2 },
  activePill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(255,255,255,0.05)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  pulseDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#10B981' },
  activeText: { color: '#FFF', fontSize: 9, fontFamily: 'Poppins-Bold' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 15, paddingHorizontal: 15, height: 48, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)', marginTop: 10 },
  searchIcon: { width: 16, height: 16, tintColor: 'rgba(255,255,255,0.4)', marginRight: 10 },
  searchInput: { flex: 1, color: '#FFF', fontFamily: 'Poppins-Medium', fontSize: 14 },
  filterScroll: { marginTop: 20 },
  filterTab: { paddingHorizontal: 18, paddingVertical: 8, borderRadius: 12, marginRight: 10, backgroundColor: 'rgba(255,255,255,0.05)' },
  filterTabActive: { backgroundColor: '#3B82F6' },
  filterTabText: { color: 'rgba(255,255,255,0.5)', fontSize: 11, fontFamily: 'Poppins-Bold' },
  filterTabTextActive: { color: '#FFF' },
  whiteCard: { flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, paddingHorizontal: 25, paddingTop: 30 },
  loanCard: { backgroundColor: '#F8FAFC', borderRadius: 30, padding: 22, marginBottom: 15, borderWidth: 1, borderColor: '#F1F5F9' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 15 },
  cliInfo: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  statusRing: { width: 44, height: 44, borderRadius: 22, borderWidth: 2, justifyContent: 'center', alignItems: 'center', backgroundColor: '#FFF' },
  statusLetter: { fontSize: 18, fontFamily: 'Poppins-Bold' },
  appId: { color: '#94A3B8', fontSize: 9, fontFamily: 'Poppins-Bold' },
  clientName: { color: '#1E293B', fontSize: 16, fontFamily: 'Poppins-Bold', marginTop: 1 },
  loanType: { color: '#64748B', fontSize: 10, fontFamily: 'Poppins-Bold', marginTop: -2 },
  statusBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10 },
  statusText: { fontSize: 9, fontFamily: 'Poppins-Bold' },
  cardBottom: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 5 },
  detailBox: { flex: 1 },
  detailLabel: { color: '#94A3B8', fontSize: 9, fontFamily: 'Poppins-Bold', letterSpacing: 0.5 },
  detailValue: { color: '#1E293B', fontSize: 14, fontFamily: 'Poppins-Bold', marginTop: 2 },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 15 },
  actionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dateText: { color: '#94A3B8', fontSize: 11, fontFamily: 'Poppins-Bold' },
  btnGroup: { flexDirection: 'row', gap: 10 },
  actionBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9', elevation: 1 },
  actionIcon: { width: 16, height: 16 },
  emptyBox: { alignItems: 'center', marginTop: 60 },
  emptyIcon: { width: 60, height: 60, tintColor: '#E2E8F0', marginBottom: 20 },
  emptyText: { color: '#94A3B8', fontSize: 12, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
});