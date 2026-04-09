// LoanScreen.js
import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StatusBar,
  StyleSheet,
  ScrollView,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/colors';
import { FONTS } from '../../constants/fonts';
import { getMyLoans, getMyLeads } from '../../api/loan';

const { width, height } = Dimensions.get('window');

export default function LoanScreen({ route, navigation }) {
  const role = route?.params?.role;
  const [dataList, setDataList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      if (role === 'EMPLOYEE') {
        const data = await getMyLeads();
        setDataList(data.data || []);
      } else {
        const data = await getMyLoans();
        setDataList(data.loans || []);
      }
    } catch (error) {
      console.error('❌ Failed to load data:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = React.useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [role]);

  useEffect(() => {
    loadData();
  }, [role]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'OPEN': return '#3B82F6';
      case 'PENDING': return '#F59E0B';
      case 'APPROVED': return '#10B981';
      case 'REJECTED': return '#EF4444';
      default: return '#64748B';
    }
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity style={styles.leadCard}>
        <View style={styles.leadHeader}>
          <View style={styles.leadInfo}>
            <View style={styles.leadAvatar}>
              <Text style={styles.avatarText}>{item.customer_name?.charAt(0)}</Text>
            </View>
            <View>
              <Text style={styles.leadName}>{item.customer_name}</Text>
              <Text style={styles.leadType}>{item.loan_type?.toUpperCase()}</Text>
            </View>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        <View style={styles.leadDetails}>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>MOBILE</Text>
            <Text style={styles.detailValue}>{item.mobile_number}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>CITY</Text>
            <Text style={styles.detailValue}>{item.city || 'N/A'}</Text>
          </View>
          <View style={styles.detailItem}>
            <Text style={styles.detailLabel}>YIELD</Text>
            <Text style={styles.detailValue}>₹{item.monthly_yield || '0'}</Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (role === 'CUSTOMER') {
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
                <Text style={styles.systemBrandText}>SHREEJI FINANCE • SECURE ASSETS</Text>
              </View>
              <Text style={styles.identityCode}>GATEWAY: LOAN</Text>
            </View>

            <View style={styles.screenHeaderTitle}>
              <Text style={styles.mainTitleP}>LOAN HUB</Text>
              <Text style={styles.subTitleP}>AUTHORIZED CREDIT NODES</Text>
            </View>
          </SafeAreaView>
        </View>

        {/* WHITE CARD CONTENT */}
        <View style={styles.whiteCardContainer}>
          <View style={styles.cardHandle} />

          <ScrollView
            contentContainerStyle={styles.scrollContentP}
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {/* PERSONAL FLEXI CARD */}
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.premiumSolutionCard}
              onPress={() => navigation.navigate('PersonalLoan')}
            >
              <View style={[styles.cardIconBox, { backgroundColor: '#EEF2FF' }]}>
                <Image source={require('../../assets/Customer/wallet.png')} style={[styles.cardIconP, { tintColor: '#4F46E5' }]} />
              </View>
              <View style={{ flex: 1, marginLeft: 15 }}>
                <Text style={styles.solutionTitle}>PERSONAL FLEXI</Text>
                <Text style={styles.solutionStatus}>10.5% ROI • UNSECURED</Text>
              </View>
              <View style={styles.arrowBox}>
                <Text style={styles.arrowP}>→</Text>
              </View>
            </TouchableOpacity>

            {/* INSTANT EXPRESS CARD */}
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.premiumSolutionCard}
              onPress={() => navigation.navigate('Instant')}
            >
              <View style={[styles.cardIconBox, { backgroundColor: '#FFF7ED' }]}>
                <Image source={require('../../assets/Customer/thunder.png')} style={[styles.cardIconP, { tintColor: '#F59E0B' }]} />
              </View>
              <View style={{ flex: 1, marginLeft: 15 }}>
                <Text style={styles.solutionTitle}>INSTANT EXPRESS</Text>
                <Text style={styles.solutionStatus}>3 MIN DISBURSAL • PAPERLESS</Text>
              </View>
              <View style={styles.arrowBox}>
                <Text style={styles.arrowP}>→</Text>
              </View>
            </TouchableOpacity>

            {/* CREDIT SHIELD CARD */}
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => navigation.navigate('EliteScreen')}
              style={styles.creditShieldCard}
            >
              <View style={styles.shieldHeaderP}>
                <View style={styles.badgeP}>
                  <Text style={styles.badgeTextP}>PREMIUM NODE</Text>
                </View>
                <Image source={require('../../assets/security.png')} style={styles.shieldIconImg} />
              </View>
              <Text style={styles.shieldTitleP}>CREDIT SHIELD</Text>
              <Text style={styles.shieldDescP}>
                Sync your bureau health in real-time to unlock prime yield tiers and higher loan limits.
              </Text>

              <View style={styles.shieldFooterP}>
                <Text style={styles.unlockText}>UNLOCK PRIME NODES</Text>
                <View style={styles.whiteArrowCircle}>
                  <Text style={styles.arrowGold}>→</Text>
                </View>
              </View>
              <Image source={require('../../assets/card.png')} style={styles.bgCardPattern} />
            </TouchableOpacity>

            <View style={styles.complianceFooter}>
              <View style={styles.secureBadgeP}>
                <Image source={require('../../assets/security.png')} style={styles.secureIconP} />
                <Text style={styles.secureTextP}>RSA ENCRYPTED TERMINAL</Text>
              </View>
              <Text style={styles.footerNote}>ALL LOAN DISBURSALS ARE SUBJECT TO CREDIT AUDIT POST-VALIDATION.</Text>
            </View>
          </ScrollView>
        </View>
      </View>
    );
  }

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />
      <SafeAreaView style={styles.container}>
        <View style={styles.screenHeader}>
          <View>
            <Text style={styles.heading}>LEAD REPOSITORY</Text>
            <Text style={styles.subHeading}>ACTIVE DATA NODES</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('NewLeads')} style={styles.addBtn}>
            <Text style={styles.addBtnText}>+ NEW LEAD</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={dataList}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#3B82F6" />}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            loading ? <ActivityIndicator color="#3B82F6" style={{ marginTop: 50 }} /> :
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No data available in this node.</Text>
              </View>
          }
        />
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  topSection: {
    backgroundColor: '#070B1E',
    paddingBottom: 25,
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
  screenHeaderTitle: {
    paddingHorizontal: 20,
    marginTop: 10,
  },
  mainTitleP: {
    color: '#FFFFFF',
    fontSize: 28,
    fontFamily: FONTS.bold,
    letterSpacing: 1,
  },
  subTitleP: {
    color: '#64748B',
    fontSize: 11,
    fontFamily: FONTS.bold,
    letterSpacing: 2,
    marginTop: 4,
  },
  whiteCardContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    paddingTop: 15,
  },
  cardHandle: {
    width: 40,
    height: 5,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 20,
  },
  scrollContentP: {
    paddingHorizontal: 20,
    paddingBottom: 50,
  },
  premiumSolutionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 22,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
  },
  cardIconBox: {
    width: 54,
    height: 54,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardIconP: { width: 22, height: 22 },
  solutionTitle: { color: '#0F172A', fontSize: 16, fontFamily: FONTS.bold },
  solutionStatus: { color: '#64748B', fontSize: 10, fontFamily: FONTS.bold, marginTop: 4 },
  arrowBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowP: { color: '#3B82F6', fontSize: 18, fontFamily: FONTS.bold },
  creditShieldCard: {
    backgroundColor: '#0F172A',
    borderRadius: 35,
    padding: 28,
    marginTop: 15,
    marginBottom: 30,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1E293B',
    elevation: 10,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  shieldHeaderP: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  badgeP: {
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
  },
  badgeTextP: { color: '#F59E0B', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 0.5 },
  shieldIconImg: { width: 24, height: 24, tintColor: '#F59E0B' },
  shieldTitleP: { color: '#FFFFFF', fontSize: 24, fontFamily: FONTS.bold },
  shieldDescP: { color: 'rgba(255,255,255,0.6)', fontSize: 12, fontFamily: FONTS.medium, lineHeight: 20, marginTop: 12, maxWidth: '85%' },
  shieldFooterP: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 30,
  },
  unlockText: { color: '#F59E0B', fontSize: 11, fontFamily: FONTS.bold, letterSpacing: 1 },
  whiteArrowCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowGold: { color: '#0F172A', fontSize: 16, fontFamily: FONTS.bold },
  bgCardPattern: { position: 'absolute', right: -30, bottom: -30, width: 150, height: 150, opacity: 0.1, tintColor: '#FFFFFF' },
  complianceFooter: { alignItems: 'center', marginTop: 20 },
  secureBadgeP: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    gap: 8,
    marginBottom: 15,
  },
  secureIconP: { width: 14, height: 14, tintColor: '#64748B' },
  secureTextP: { color: '#64748B', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 1 },
  footerNote: { color: '#94A3B8', fontSize: 8, fontFamily: FONTS.medium, textAlign: 'center', lineHeight: 14, paddingHorizontal: 40 },

  // Employee Styles
  screenHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 10, marginBottom: 10 },
  heading: { color: '#fff', fontSize: 20, fontFamily: FONTS.bold },
  subHeading: { color: '#64748B', fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 2, marginTop: 2 },
  addBtn: { backgroundColor: '#3B82F6', paddingHorizontal: 15, paddingVertical: 8, borderRadius: 10 },
  addBtnText: { color: '#FFF', fontSize: 11, fontFamily: FONTS.bold },
  listContent: { padding: 20, paddingBottom: 100 },
  leadCard: { backgroundColor: '#0F172A', borderRadius: 25, padding: 20, marginBottom: 15, borderWidth: 1, borderColor: '#1E293B' },
  leadHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  leadInfo: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  leadAvatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#1E293B', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#3B82F6' },
  avatarText: { color: '#3B82F6', fontSize: 18, fontFamily: FONTS.bold },
  leadName: { color: '#FFF', fontSize: 15, fontFamily: FONTS.bold },
  leadType: { color: '#64748B', fontSize: 10, fontFamily: FONTS.bold, marginTop: 2 },
  leadDetails: { flexDirection: 'row', justifyContent: 'space-between', borderTopWidth: 1, borderTopColor: '#1E293B', paddingTop: 15 },
  detailItem: { flex: 1 },
  detailLabel: { color: '#64748B', fontSize: 8, fontFamily: FONTS.bold, marginBottom: 4 },
  detailValue: { color: '#FFF', fontSize: 11, fontFamily: FONTS.semiBold },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  statusText: { color: '#fff', fontSize: 9, fontFamily: FONTS.bold },
  emptyBox: { padding: 50, alignItems: 'center' },
  emptyText: { color: '#64748B', fontFamily: FONTS.medium, textAlign: 'center' }
});

