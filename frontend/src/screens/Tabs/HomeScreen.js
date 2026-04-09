import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FONTS } from '../../constants/fonts';
import COLORS from '../../constants/colors';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { BASE_URL, STORAGE_URL } from '../../constants/api';
import client from '../../api/client';
import { getMyLoans, getNotifications } from '../../api/loan';
import { ActivityIndicator, Alert } from 'react-native';

const { width } = Dimensions.get('window');

export default function HomeScreen({ route, navigation }) {
  const role = route?.params?.role;
  const successMessage = route?.params?.success;

  console.log('home', role);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [leadCount, setLeadCount] = useState(0);
  const [appliedLoans, setAppliedLoans] = useState([]);
  const [eliteApps, setEliteApps] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loadingLoans, setLoadingLoans] = useState(false);
  const [error, setError] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);

  useFocusEffect(
    React.useCallback(() => {
      fetchProfileData();
      if (role === 'EMPLOYEE' || role === 'PARTNER') fetchWalletBalance();
      if (role === 'EMPLOYEE') fetchLeadCount();
      if (role === 'CUSTOMER') {
        fetchAppliedLoans();
        fetchNotifications();
        fetchEliteApps();
      }

      if (successMessage) {
        Alert.alert('Success', 'Your loan application has been submitted successfully!');
        navigation.setParams({ success: null });
      }
    }, [role, successMessage]),
  );

  const fetchAppliedLoans = async () => {
    try {
      setLoadingLoans(true);
      const res = await getMyLoans();
      setAppliedLoans(res.loans || []);
    } catch (e) {
      console.log('Fetch loans error', e);
    } finally {
      setLoadingLoans(false);
    }
  };

  const fetchEliteApps = async () => {
    try {
      const res = await client.get('/loans/elite');
      setEliteApps(res.data.applications || []);
    } catch (e) {
      console.log('Fetch elite error', e);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await getNotifications();
      setNotifications(res.notifications || []);
    } catch (e) {
      console.log('Fetch notifications error', e);
    }
  };

  const fetchWalletBalance = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const response = await axios.get(`${BASE_URL}/wallet`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.success) {
        setWalletBalance(response.data.available_liquidity);
      }
    } catch (e) {
      console.log('Wallet balance error', e);
    }
  };

  const fetchLeadCount = async () => {
    try {
      const response = await axios.get(`${BASE_URL}/leads`, {
        headers: { Authorization: `Bearer ${await AsyncStorage.getItem('access_token')}` }
      });
      setLeadCount(response.data.data?.length || 0);
    } catch (e) {
      console.log('Lead count error', e);
    }
  };

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem('access_token');

      if (!token) {
        console.log('No token found');
        setError('No authentication token');
        return;
      }

      console.log('🔑 Full Token:', token);
      console.log('🔗 BASE_URL:', BASE_URL);

      const url = `${BASE_URL}/user/profile`;
      console.log('📡 Full URL:', url);

      const response = await axios.get(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        timeout: 10000,
      });

      console.log('✅ HomeScreen Response Data:', response?.data);

      if (response && response.data) {
        // Try all possibilities for profile data
        const userData = response.data.profile || response.data.user || response.data;
        console.log('👤 Processed User Data:', userData);
        setProfile(userData);
      } else {
        console.log('⚠️ Response or Data is empty');
      }
    } catch (error) {
      console.error('❌ HomeScreen profile error FULL:', error);
      console.error('❌ Error config:', error.config);
      console.error('❌ Error message:', error.message);
      console.error('❌ Error response:', error.response?.data);
      setError(error.message || 'Network error');
    } finally {
      setLoading(false);
    }
  };

  const getProfileImageUrl = () => {
    if (profile?.avatar_url) {
      if (profile.avatar_url.startsWith('http')) return profile.avatar_url;
      // Use the exported STORAGE_URL
      return `${STORAGE_URL}/${profile.avatar_url}`;
    }
    return 'https://i.pravatar.cc/150';
  };

  // Get user name - show default if no name
  const getUserName = () => {
    // Postman response shows 'name' field
    return profile?.name || profile?.full_name || 'User';
  };

  // Get first name for welcome message
  const getFirstName = () => {
    if (profile?.full_name) {
      const nameParts = profile.full_name.split(' ');
      return nameParts[0] || 'User';
    }
    return 'User';
  };

  if (role === 'PARTNER') {
    return (
      <>
        <StatusBar
          barStyle="light-content"
          backgroundColor={COLORS.background}
          translucent={false}
        />

        <SafeAreaView
          style={{ flex: 1, backgroundColor: COLORS.background }}
          edges={['top']}
        >
          {/* DARK PREMIUM HEADER */}
          <View style={styles.systemStatusBar}>
            <View style={styles.systemStatusLeft}>
              <View style={styles.shieldPulseWrap}>
                <Image source={require('../../assets/security.png')} style={styles.systemIcon} />
              </View>
              <Text style={styles.systemBrandText}>SHREEJA FINANCE • SECURE TERMINAL</Text>
            </View>
            <Text style={styles.identityCode}>IDENTITY: D</Text>
          </View>

          <View style={styles.partnerHeaderContent}>
            <View style={styles.partnerInfoSide}>
              <View style={styles.avatarWrapperLarge}>
                <Image
                  source={{ uri: getProfileImageUrl() }}
                  style={styles.empAvatarLarge}
                />
                <View style={[styles.statusDotLarge, { backgroundColor: '#22C55E' }]} />
              </View>
              <View>
                <Text style={styles.portalLabel}>PARTNER DASHBOARD</Text>
                <Text style={styles.partnerNameText}>{getUserName().toUpperCase()}</Text>
              </View>
            </View>

            <View style={styles.rightIconsContainer}>
              <TouchableOpacity
                onPress={() => navigation.navigate('Notification')}
                style={styles.notifBtnPremium}
              >
                <Image
                  source={require('../../assets/Customer/bell.png')}
                  style={styles.bellIconLarge}
                />
                <View style={styles.notifDotPremium} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            <View style={styles.partnerWelcomeSection}>
              <Text style={styles.welcomeTextSmall}>WELCOME, {getFirstName().toUpperCase()}</Text>
            </View>

            {/* MAIN WHITE CONTENT */}
            <View style={styles.mainWhiteContent}>
              {/* PAYOUT CARD */}
              <TouchableOpacity
                onPress={() => navigation.navigate('Wallet')}
                style={styles.newBalanceCard}
              >
                <View style={styles.scoreCardRow}>
                  <View>
                    <Text style={styles.newCardLabel}>TOTAL PAYOUT</Text>
                    <Text style={[styles.newScoreValue, { fontSize: 32 }]}>₹{walletBalance?.toLocaleString('en-IN') || '0'}</Text>
                  </View>
                  <View style={[styles.scoreStatusBadge, { backgroundColor: '#F0FDF4' }]}>
                    <Text style={[styles.scoreStatusText, { color: '#16A34A' }]}>SETTLED</Text>
                  </View>
                </View>
                <View style={styles.scoreFooterRow}>
                  <View style={[styles.eliteOfferButton, { backgroundColor: '#1E293B' }]}>
                    <Text style={styles.eliteOfferText}>VIEW LEDGER</Text>
                  </View>
                  <Text style={styles.scoreSyncText}>Next payout: Feb 28</Text>
                </View>
              </TouchableOpacity>

              <View style={styles.sectionDividerRow}>
                <Text style={styles.newSectionTitle}>PARTNER ACTIONS</Text>
              </View>

              <View style={styles.newActionRow}>
                <TouchableOpacity
                  style={[styles.premiumActionCard, {
                    width: '100%',
                    flexDirection: 'row',
                    alignItems: 'center',
                    padding: 25,
                    backgroundColor: '#F8FAFC',
                    overflow: 'hidden'
                  }]}
                  onPress={() => navigation.navigate('NewLeads')}
                >
                  {/* Decorative Background Pattern */}
                  <View style={{
                    position: 'absolute',
                    right: -20,
                    top: -20,
                    opacity: 0.05,
                    transform: [{ rotate: '45deg' }]
                  }}>
                    <Image source={require('../../assets/upload.png')} style={{ width: 120, height: 120, tintColor: COLORS.primary }} />
                  </View>

                  <View style={[styles.newIconWrap, {
                    backgroundColor: COLORS.primary,
                    width: 54,
                    height: 54,
                    borderRadius: 16,
                    marginBottom: 0, // Reset margin for horizontal layout
                    marginRight: 20
                  }]}>
                    <Image source={require('../../assets/upload.png')} style={{ tintColor: '#FFF', width: 22, height: 22 }} />
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={[styles.premiumActionTitle, { fontSize: 18, color: '#0F172A' }]}>New Lead Intake</Text>
                    <Text style={[styles.premiumActionSub, { fontSize: 12, color: '#64748B', marginTop: 2 }]}>Initialize fresh customer application</Text>
                  </View>

                  <View style={{ backgroundColor: '#E2E8F0', padding: 8, borderRadius: 12 }}>
                    <Text style={{ fontSize: 18, color: '#64748B', fontWeight: 'bold' }}>›</Text>
                  </View>
                </TouchableOpacity>
              </View>

              <View style={styles.sectionDividerRow}>
                <Text style={styles.newSectionTitle}>RECENT ACTIVITY</Text>
              </View>

              <View style={[styles.newComplianceCard, { justifyContent: 'center', backgroundColor: '#F8FAFC', borderStyle: 'dotted' }]}>
                <Text style={[styles.complianceDesc, { textAlign: 'center' }]}>No recent activity found. Start a new lead to begin.</Text>
              </View>
            </View>
          </ScrollView>
        </SafeAreaView>
      </>
    );
  }

  if (role === 'EMPLOYEE') {
    return (
      <View style={styles.employeeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

        {/* TOP SYSTEM BAR MIMIC (ULTRA-FIXED) */}
        <SafeAreaView edges={['top']} style={styles.topStickyHeader}>
          <View style={styles.systemStatusBar}>
            <View style={styles.systemStatusLeft}>
              <View style={styles.shieldPulseWrap}>
                <Image source={require('../../assets/security.png')} style={styles.systemIcon} />
              </View>
              <Text style={styles.systemBrandText}>SHREEJA FINANCE • SECURE TERMINAL</Text>
            </View>
            <Text style={styles.identityCode}>IDENTITY: F</Text>
          </View>

          {/* USER PROFILE HEADER (REFINED) */}
          <View style={styles.profileHeader}>
            <View style={styles.profileInfoSide}>
              <View style={styles.avatarWrapperLarge}>
                <Image
                  source={{ uri: getProfileImageUrl() }}
                  style={styles.empAvatarLarge}
                />
                <View style={[styles.statusDotLarge, { backgroundColor: '#22C55E' }]} />
              </View>
              <View style={styles.profileTextSide}>
                <Text style={styles.portalLabel}>EMPLOYEE NODE</Text>
                <Text style={styles.empNameLarge}>{getUserName().toUpperCase()}</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.notifBtnPremium}
              onPress={() => navigation.navigate('Notification')}
            >
              <Image source={require('../../assets/Customer/bell.png')} style={styles.bellIconLarge} />
              <View style={styles.notifDotPremium} />
            </TouchableOpacity>
          </View>
        </SafeAreaView>

        <ScrollView
          showsVerticalScrollIndicator={false}
          bounces={false}
          contentContainerStyle={{ flexGrow: 1, backgroundColor: '#070B1E' }}
        >
          {/* WORKSPACE INDICATOR (DARK SECTION) */}
          <View style={styles.workspaceHeaderMin}>
            <View>
              <Text style={styles.workspaceTitleMin}>WORKSPACE</Text>
              <Text style={styles.officeTextMin}>PUNE REGIONAL HUB</Text>
            </View>
            <View style={styles.sessionBadgeMin}>
              <View style={styles.pulseDot} />
              <Text style={styles.sessionTextMin}>ACTIVE SESSION</Text>
            </View>
          </View>

          {/* MAIN WHITE CARD CONTAINER (REFINED) */}
          <View style={styles.homeWhiteCardPremium}>
            <View style={styles.cardHandlePremium} />

            <View style={styles.gatewayHeaderBox}>
              <Text style={styles.gateTitlePremium}>WORKSPACE GATEWAY</Text>
              <Text style={styles.gateSubPremium}>FINANCIAL OPERATIONS & FIELD LOGISTICS</Text>
            </View>

            {/* COMMISSIONS SNOW-PREMIUM LIGHT CARD */}
            <View style={styles.commissionWrapperPremium}>
              <TouchableOpacity style={styles.snowPremiumCard} activeOpacity={0.9}>
                <Image source={require('../../assets/card.png')} style={styles.snowCardPattern} />
                <View style={styles.lightCardHeader}>
                  <Text style={styles.snowLabel}>MY COMMISSIONS</Text>
                  <View style={styles.liveSyncBadge}>
                    <Image source={require('../../assets/rise.png')} style={styles.syncRiseIcon} />
                    <Text style={styles.syncTextSnow}>REAL-TIME</Text>
                  </View>
                </View>

                <View style={styles.amountRowSnow}>
                  <Text style={styles.currencySymbolSnow}>₹</Text>
                  <Text style={styles.snowAmount}>{walletBalance?.toLocaleString('en-IN') || '0'}</Text>
                </View>

                <View style={styles.lightCardFooter}>
                  <Text style={styles.snowSubText}>AVAILABLE FOR PAYOUT</Text>
                  <TouchableOpacity onPress={() => navigation.navigate('Wallet')} style={styles.ledgerBtnSnow}>
                    <Text style={styles.ledgerBtnText}>VIEW WALLET</Text>
                    <Text style={styles.ledgerBtnArrow}>›</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </View>

            {/* ANALYTICS BANNER PREMIUM LIGHT */}
            <View style={styles.metricGridPremium}>
              <TouchableOpacity activeOpacity={0.9} style={styles.premiumBannerCard} onPress={() => navigation.navigate('Leads')}>
                <View style={styles.bannerIconBox}>
                  <Image source={require('../../assets/clipboard.png')} style={styles.bannerIcon} />
                </View>
                <View style={styles.bannerContent}>
                  <Text style={styles.bannerTitle}>ACTIVE LEADS</Text>
                  <Text style={styles.bannerSub}>Pipeline & Processing</Text>
                </View>
                <View style={styles.bannerValueBox}>
                  <Text style={styles.bannerValue}>{leadCount < 10 ? `0${leadCount}` : leadCount}</Text>
                </View>
                <View style={styles.bannerArrowBox}>
                  <Text style={styles.bannerArrow}>›</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* FIELD PROTOCOLS LIGHT */}
            <View style={styles.protocolsSectionSnow}>
              <Text style={styles.protocolHeadingSnow}>FIELD PROTOCOLS</Text>
              <View style={styles.protocolGridSnow}>
                <TouchableOpacity
                  style={styles.protocolCardSnow}
                  onPress={() => navigation.navigate('NewLeads')}
                >
                  <View style={styles.protocolIconCircle}>
                    <Text style={styles.protocolPlus}>+</Text>
                  </View>
                  <Text style={styles.protocolTitleSnow}>NEW LEAD</Text>
                  <Text style={styles.protocolSubSnow}>CREATE LEAD</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.protocolCardSnow}
                  onPress={() => navigation.navigate('Leads')}
                >
                  <View style={[styles.protocolIconCircle, { backgroundColor: '#F0F9FF', borderColor: '#BAE6FD' }]}>
                    <Image source={require('../../assets/document.png')} style={[styles.protocolIconImg, { tintColor: '#0ea5e9' }]} />
                  </View>
                  <Text style={styles.protocolTitleSnow}>MY LEADS</Text>
                  <Text style={styles.protocolSubSnow}>PIPLINE</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* SECURE FOOTER PREMIUM */}
            <View style={styles.footerSnow}>
              <View style={styles.footerInnerSnow}>
                <View style={styles.secureIconCircle}>
                  <Image source={require('../../assets/security.png')} style={styles.secureIconImg} />
                </View>
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={styles.footerTitleSnow}>SHREEJA FINANCE COMPLIANCE</Text>
                  <Text style={styles.footerDescSnow}>ALL FIELD ACTIVITIES ARE SUBJECT TO PERFORMANCE AUDIT. PLEASE DOCUMENT CUSTOMER CONSENT FOR EVERY LEAD CREATED.</Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  // ============ CUSTOMER UI ONLY ============
  if (role === 'CUSTOMER') {
    return (
      <View style={{ flex: 1, backgroundColor: '#070B1E' }}>
        <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

        <SafeAreaView edges={['top']} style={{ backgroundColor: '#070B1E' }}>
          <View style={styles.systemStatusBar}>
            <View style={styles.systemStatusLeft}>
              <View style={styles.shieldPulseWrap}>
                <Image source={require('../../assets/security.png')} style={styles.systemIcon} />
              </View>
              <Text style={styles.systemBrandText}>SHREEJA FINANCE • SECURE TERMINAL</Text>
            </View>
            <Text style={styles.identityCode}>ID: CST-724</Text>
          </View>

          <View style={styles.profileHeader}>
            <View style={styles.profileInfoSide}>
              <View style={styles.avatarWrapperLarge}>
                <Image
                  source={{ uri: getProfileImageUrl() }}
                  style={styles.empAvatarLarge}
                />
                <View style={[styles.statusDotLarge, { backgroundColor: '#22C55E' }]} />
              </View>
              <View style={styles.profileTextSide}>
                <Text style={styles.empNameLarge}>{getUserName().toUpperCase()}</Text>
                <View style={styles.vipTag}>
                  <Text style={styles.vipTagText}>ELITE MEMBER</Text>
                </View>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity onPress={() => navigation.navigate('Message')} style={styles.iconCircleHeader}>
                <Image source={require('../../assets/Customer/message.png')} style={styles.iconHeaderSmall} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => navigation.navigate('Notification')} style={styles.iconCircleHeader}>
                <Image source={require('../../assets/Customer/bell.png')} style={styles.iconHeaderSmall} />
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>

        <ScrollView
          showsVerticalScrollIndicator={false}
          bounces={false}
          style={{ backgroundColor: '#070B1E' }}
        >
          <View style={styles.mainWhiteContent}>
            <View style={styles.cardHandle} />

            {/* CREDIT SCORE CARD */}
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => navigation.navigate('EliteScreen')}
              style={styles.newBalanceCard}
            >
              <View style={styles.scoreCardRow}>
                <View>
                  <Text style={styles.newCardLabel}>EXPERIAN CREDIT SCORE</Text>
                  <Text style={styles.newScoreValue}>{profile?.credit_score || '784'}</Text>
                </View>
                <View style={styles.scoreStatusBadge}>
                  <Text style={styles.scoreStatusText}>ELITE PROFILE</Text>
                </View>
              </View>

              <View style={styles.scoreFooterRow}>
                <Text style={styles.scoreSyncText}>Secure financial handshake active</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('EliteScreen')}
                  style={styles.checkReportBtnPremium}
                >
                  <Text style={styles.checkReportTextPremium}>CHECK REPORT</Text>
                  <Text style={styles.checkReportArrow}>›</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>

            <View style={styles.sectionDividerRow}>
              <Text style={styles.newSectionTitle}>QUICK APPLY</Text>
            </View>

            <View style={styles.newActionRow}>
              <TouchableOpacity
                style={styles.premiumActionCard}
                onPress={() => navigation.navigate('Instant')}
              >
                <View style={[styles.newIconWrap, { backgroundColor: '#FFF7ED' }]}>
                  <Image source={require('../../assets/Customer/thunder.png')} style={[styles.newActionIcon, { tintColor: '#F59E0B' }]} />
                </View>
                <Text style={styles.premiumActionTitle}>EXPRESS CASH</Text>
                <Text style={styles.premiumActionSub}>Up to ₹ 1.5L</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.premiumActionCard}
                onPress={() => navigation.navigate('PersonalLoan')}
              >
                <View style={[styles.newIconWrap, { backgroundColor: '#EFF6FF' }]}>
                  <Image source={require('../../assets/Customer/wallet.png')} style={[styles.newActionIcon, { tintColor: '#3B82F6' }]} />
                </View>
                <Text style={styles.premiumActionTitle}>FLEXI LOAN</Text>
                <Text style={styles.premiumActionSub}>Up to ₹ 25L</Text>
              </TouchableOpacity>
            </View>

            {/* NEW: RECENT APPLICATIONS LIST */}
            <View style={styles.sectionDividerRow}>
              <Text style={styles.newSectionTitle}>PROTOCOL LOG (APPLICATIONS)</Text>
              <TouchableOpacity onPress={() => navigation.navigate('MyLoans')}>
                <Text style={styles.viewAllText}>VIEW ALL</Text>
              </TouchableOpacity>
            </View>

            {loadingLoans ? (
              <View style={[styles.newComplianceCard, { height: 100, justifyContent: 'center' }]}>
                <ActivityIndicator color={COLORS.primary} />
              </View>
            ) : (appliedLoans.length > 0 || eliteApps.length > 0) ? (
              <>
                {/* Elite Apps First */}
                {eliteApps.slice(0, 2).map((app) => (
                  <TouchableOpacity
                    key={'elite-' + app.id}
                    style={styles.applicationCard}
                    onPress={() => navigation.navigate('EliteScreen')}
                  >
                    <View style={[styles.appIconBox, { backgroundColor: '#F0F9FF' }]}>
                      <Image
                        source={require('../../assets/security.png')}
                        style={[styles.appIcon, { tintColor: COLORS.primary }]}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.appTitle, { color: COLORS.primary }]}>ELITE PROTOCOL</Text>
                      <Text style={styles.appSub}>Score: {app.score} • {new Date(app.created_at).toLocaleDateString()}</Text>
                    </View>
                    <View style={[styles.statusTag, { backgroundColor: app.status === 'APPROVED' ? '#F0FDF4' : '#FFF7ED' }]}>
                      <Text style={[styles.statusTagText, { color: app.status === 'APPROVED' ? '#16A34A' : '#F59E0B' }]}>
                        {app.status === 'APPROVED' ? 'VERIFIED' : app.status}
                      </Text>
                    </View>
                  </TouchableOpacity>
                ))}

                {/* Regular Loans */}
                {appliedLoans.slice(0, 3).map((loan) => (
                  <TouchableOpacity
                    key={loan.id}
                    style={styles.applicationCard}
                    onPress={() => navigation.navigate('MyLoans')}
                  >
                    <View style={styles.appIconBox}>
                      <Image
                        source={require('../../assets/document.png')}
                        style={[styles.appIcon, { tintColor: loan.status === 'APPROVED' ? '#16A34A' : '#3B82F6' }]}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.appTitle}>{loan.loan_type.toUpperCase()} LOAN</Text>
                      <Text style={styles.appSub}>₹{loan.loan_amount} • {new Date(loan.created_at).toLocaleDateString()}</Text>
                    </View>
                    <View style={[styles.statusTag, { backgroundColor: loan.status === 'APPROVED' ? '#F0FDF4' : '#FFF7ED' }]}>
                      <Text style={[styles.statusTagText, { color: loan.status === 'APPROVED' ? '#16A34A' : '#F59E0B' }]}>{loan.status}</Text>
                    </View>
                  </TouchableOpacity>
                ))}
              </>
            ) : (
              <View style={[styles.newComplianceCard, { height: 100, justifyContent: 'center', borderStyle: 'dotted' }]}>
                <Text style={styles.complianceDesc}>No active loan protocols found.</Text>
              </View>
            )}

            <TouchableOpacity style={styles.newComplianceCard}>
              <View style={styles.complianceIconBox}>
                <Image source={require('../../assets/security.png')} style={styles.complianceIconImg} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.complianceTitle}>IDENTITY PROTECTION</Text>
                <Text style={styles.complianceDesc}>Your financial data is encrypted and secure.</Text>
              </View>
              <Text style={styles.complianceLink}>SECURE</Text>
            </TouchableOpacity>

            <View style={{ height: 100 }} />
          </View>
        </ScrollView>
      </View>
    );
  }

  // DEFAULT - NO ROLE
  return (
    <View style={styles.container}>
      <Text style={styles.welcome}>NO ROLE SELECTED</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Customer style
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundAlt,
    // paddingHorizontal: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginBottom: 15,
  },
  contentcontainer: {
    paddingHorizontal: 15,
  },
  star: {
    width: 18,
    height: 18,
    tintColor: COLORS.primary,
  },
  roleText: {
    color: COLORS.white,
    fontSize: 12,
    fontFamily: 'Poppins-SemiBold',
  },
  logoView: {
    borderRadius: 20,
    borderColor: COLORS.primary,
    borderWidth: 1,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  company: {
    color: COLORS.white,
    fontSize: 16,
    fontFamily: 'Poppins-Medium',
  },
  rightIcons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  iconBtn: {
    marginRight: 12,
  },
  icon: {
    width: 23,
    height: 23,
  },
  avatar: {
    width: 25,
    height: 25,
    borderRadius: 18,
  },
  optionImage: {
    height: 30,
    width: 30,
    resizeMode: 'contain',
  },
  welcome: {
    color: '#fff',
    fontSize: 22,
    fontFamily: 'Poppins-SemiBold',
    includeFontPadding: false,
  },
  sub: {
    fontFamily: 'Poppins-Medium',
    includeFontPadding: false,
  },
  balanceCard: {
    marginTop: 20,
    backgroundColor: COLORS.card,
    borderRadius: 30,
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderWidth: 0.6,
    borderColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  PbalanceCard: {
    backgroundColor: COLORS.card,
    borderRadius: 30,
    paddingHorizontal: 15,
    paddingVertical: 15,
    borderWidth: 0.6,
    borderColor: COLORS.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    // alignItems: 'center',
  },
  cardLabel: {
    color: '#6B7280',
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
  },
  amount: {
    color: COLORS.darkText,
    fontSize: 34,
    fontFamily: 'Poppins-SemiBold',
  },
  ledgerBtn: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 0.8,
    borderColor: COLORS.primary,
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 5,
  },

  PledgerBtn: {
    // alignItems: 'flex-end',
    borderRadius: 20,
  },
  ledgerText: {
    color: COLORS.primary,
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#0B1526',
    borderRadius: 28,
    padding: 20,
    alignItems: 'center',
  },
  CactionCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderRadius: 28,
    padding: 20,
    borderWidth: 0.8,
    borderColor: COLORS.border,
  },
  iconWrap: {
    borderWidth: 1,
    padding: 14,
    borderRadius: 20,
    marginBottom: 14,
    width: '35%',

    borderColor: COLORS.border,
  },
  actionIcon: {
    width: 22,
    height: 22,
  },
  CactionTitle: {
    color: '#fff',
    fontSize: 15,
    fontFamily: 'Poppins-Regular',
  },
  CactionSub: {
    color: '#6B7280',
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
  },
  actionTitle: {
    color: '#fff',
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
  },
  actionSub: {
    color: '#6B7280',
    fontSize: 11,
    marginTop: 4,
    fontFamily: 'Poppins-Medium',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 30,
    alignItems: 'center',
    // justifyContent:'center'
  },
  sectionTitle: {
    color: COLORS.white,
    fontFamily: 'Poppins-Medium',
    fontSize: 12,
    // marginTop: 20,
  },
  viewAll: {
    color: COLORS.white,
    fontFamily: 'Poppins-SemiBold',

    fontSize: 12,
  },
  CemptyBox: {
    marginTop: 20,
    backgroundColor: '#0B1526',
    borderRadius: 30,
    // height: 120,
    alignItems: 'center',
    // justifyContent: 'center',
    marginBottom: 20,
    flexDirection: 'row',
    gap: 10,
    padding: 10,
    borderWidth: 0.5,
    borderColor: COLORS.border,
  },
  emptyBox: {
    marginTop: 20,
    backgroundColor: '#0B1526',
    borderRadius: 30,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyText: {
    color: '#6B7280',
    fontFamily: 'Poppins-Medium',
  },
  CemptyText: {
    color: COLORS.white,
    fontFamily: 'Poppins-Medium',
    letterSpacing: 1,
  },
  // --- NEW PREMIUM STYLES ---
  vipTag: {
    backgroundColor: COLORS.goldBg,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: COLORS.gold + '33',
    alignSelf: 'flex-start',
    marginBottom: 4,
  },
  vipTagText: {
    color: COLORS.gold,
    fontSize: 9,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 0.5,
  },
  iconBtnHeader: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  iconHeader: {
    width: 20,
    height: 20,
  },
  badgeDot: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.error,
    borderWidth: 1.5,
    borderColor: COLORS.background,
  },
  topContentPadding: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 25,
  },
  // --- EMPLOYEE PREMIUM STYLES ---
  employeeContainer: {
    flex: 1,
    backgroundColor: '#070B1E',
  },
  topStickyHeader: {
    backgroundColor: '#070B1E',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  statusBarMimic: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: 'space-between',
  },
  statusShield: {
    width: 14,
    height: 14,
    tintColor: '#4F46E5',
  },
  statusTabText: {
    color: '#94A3B8',
    fontSize: 9,
    fontFamily: FONTS.semiBold,
    letterSpacing: 1,
  },
  identityText: {
    color: '#22C55E',
    fontSize: 8,
    fontFamily: FONTS.semiBold,
  },
  userInfoSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  avatarPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  empAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  portalLabel: {
    color: '#4F46E5',
    fontSize: 9,
    fontFamily: FONTS.semiBold,
    letterSpacing: 1,
  },
  empName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: FONTS.semiBold,
  },
  notifCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bellIcon: {
    width: 20,
    height: 20,
    tintColor: '#FFFFFF',
  },
  notifDot: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EF4444',
  },
  workspaceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  workspaceTitle: {
    color: '#FFFFFF',
    fontSize: 22,
    fontFamily: FONTS.semiBold,
    letterSpacing: 0.5,
  },
  workspaceOffice: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: FONTS.medium,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  sessionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(79, 70, 229, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 8,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F59E0B',
  },
  sessionText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontFamily: FONTS.semiBold,
  },
  employeeCardWrapper: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  commissionCard: {
    backgroundColor: '#0B1526',
    borderRadius: 35,
    padding: 30,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  cardBgPattern: {
    position: 'absolute',
    right: -20,
    bottom: -20,
    width: 150,
    height: 150,
    opacity: 0.05,
    tintColor: '#FFFFFF',
  },
  commissionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  commLabel: {
    color: '#64748B',
    fontSize: 11,
    fontFamily: FONTS.semiBold,
    letterSpacing: 2,
  },
  realtimeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    gap: 5,
  },
  riseIcon: {
    width: 10,
    height: 10,
    tintColor: '#22C55E',
  },
  realtimeText: {
    color: '#22C55E',
    fontSize: 9,
    fontFamily: FONTS.semiBold,
  },
  commAmount: {
    color: '#FFFFFF',
    fontSize: 42,
    fontFamily: FONTS.semiBold,
    marginBottom: 10,
  },
  commFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 5,
  },
  commSub: {
    color: '#64748B',
    fontSize: 9,
    fontFamily: FONTS.medium,
    letterSpacing: 1,
  },
  viewWalletBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  viewWalletText: {
    color: '#4F46E5',
    fontSize: 11,
    fontFamily: FONTS.semiBold,
  },
  viewWalletArrow: {
    color: '#4F46E5',
    fontSize: 14,
    fontWeight: 'bold',
  },
  metricGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    gap: 15,
    marginBottom: 30,
  },
  metricItem: {
    flex: 1,
    backgroundColor: '#0B1526',
    borderRadius: 30,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  metricIconBox: {
    width: 44,
    height: 44,
    borderRadius: 15,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  mIcon: {
    width: 20,
    height: 20,
  },
  metricValue: {
    color: '#FFFFFF',
    fontSize: 32,
    fontFamily: FONTS.semiBold,
  },
  metricLabel: {
    color: '#64748B',
    fontSize: 8,
    fontFamily: FONTS.semiBold,
    letterSpacing: 1,
    marginTop: 2,
  },
  actionSection: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  sectionHeading: {
    color: '#64748B',
    fontSize: 11,
    fontFamily: FONTS.semiBold,
    letterSpacing: 2,
    marginBottom: 15,
  },
  actionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 15,
  },
  actionSquare: {
    flex: 1,
    backgroundColor: '#0B1526',
    borderRadius: 30,
    padding: 25,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.03)',
  },
  sqIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 18,
    backgroundColor: 'rgba(79, 70, 229, 0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
    borderWidth: 1,
    borderColor: 'rgba(79, 70, 229, 0.2)',
  },
  sqPlus: {
    color: '#4F46E5',
    fontSize: 28,
    fontFamily: FONTS.medium,
  },
  sqIcon: {
    width: 20,
    height: 20,
    tintColor: '#6366F1',
  },
  sqTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: FONTS.semiBold,
  },
  sqSub: {
    color: '#64748B',
    fontSize: 9,
    fontFamily: FONTS.medium,
    marginTop: 2,
  },
  complianceBox: {
    marginHorizontal: 20,
    backgroundColor: '#0B1526',
    borderRadius: 30,
    padding: 25,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(79, 70, 229, 0.2)',
  },
  compShield: {
    width: 32,
    height: 32,
    tintColor: '#4F46E5',
  },
  compTitle: {
    color: '#FFFFFF',
    fontSize: 13,
    fontFamily: FONTS.semiBold,
    marginBottom: 8,
  },
  compDesc: {
    color: '#94A3B8',
    fontSize: 9,
    fontFamily: FONTS.medium,
    lineHeight: 14,
  },
  scoreTitleHeader: {
    color: COLORS.gray,
    fontSize: 11,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 2,
    opacity: 0.7,
  },
  scoreSubHeader: {
    color: COLORS.white,
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
    marginTop: 4,
  },
  mainWhiteContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    paddingTop: 15,
    paddingHorizontal: 22,
    minHeight: Dimensions.get('window').height * 0.75,
    marginTop: 10,
  },
  cardHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#F1F5F9',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 25,
  },
  newBalanceCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 25,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 15,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    marginBottom: 30,
  },
  scoreCardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  newCardLabel: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 1,
  },
  newScoreValue: {
    color: '#0F172A',
    fontSize: 48,
    fontFamily: 'Poppins-Bold',
    marginTop: 5,
  },
  scoreStatusBadge: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#DCFCE7',
  },
  scoreStatusText: {
    color: '#16A34A',
    fontSize: 10,
    fontFamily: 'Poppins-Bold',
  },
  scoreFooterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
  },
  eliteOfferButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: '#3B82F6',
  },
  eliteOfferText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontFamily: 'Poppins-Bold',
  },
  scoreSyncText: {
    color: '#94A3B8',
    fontSize: 11,
    fontFamily: 'Poppins-Medium',
  },
  sectionDividerRow: {
    marginBottom: 20,
    marginTop: 10,
  },
  newSectionTitle: {
    color: '#64748B',
    fontSize: 11,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 1.5,
  },
  newActionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  premiumActionCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 22,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  newIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 18,
  },
  newActionIcon: {
    width: 20,
    height: 20,
  },
  premiumActionTitle: {
    color: '#0F172A',
    fontSize: 15,
    fontFamily: 'Poppins-Bold',
  },
  premiumActionSub: {
    color: '#64748B',
    fontSize: 11,
    fontFamily: 'Poppins-Medium',
    marginTop: 4,
  },
  newComplianceCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 25,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  complianceIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  complianceIconImg: {
    width: 20,
    height: 20,
    tintColor: '#3B82F6',
  },
  complianceTitle: {
    color: '#0F172A',
    fontSize: 13,
    fontFamily: 'Poppins-Bold',
  },
  complianceDesc: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: 'Poppins-Medium',
    marginTop: 2,
    lineHeight: 14,
  },
  complianceLink: {
    color: '#3B82F6',
    fontSize: 10,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 1,
  },
  iconCircleHeader: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconHeaderSmall: {
    width: 22,
    height: 22,
    tintColor: '#FFFFFF',
  },
  vipTag: {
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.2)',
    marginTop: 6,
    alignSelf: 'flex-start',
  },
  vipTagText: {
    color: '#F59E0B',
    fontSize: 9,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 0.5,
  },
  // --- EMPLOYEE SPECIFIC ---
  activeSessionBadge: {
    backgroundColor: '#0F172A',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    gap: 8,
  },
  activeSessionText: {
    color: COLORS.white,
    fontSize: 10,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 0.5,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
  },
  pulseDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: COLORS.success,
  },
  // --- SNOW-PREMIUM EMPLOYEE UI STYLES ---
  employeeContainer: {
    flex: 1,
    backgroundColor: '#070B1E',
  },
  topStickyHeader: {
    backgroundColor: '#070B1E',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.03)',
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
    gap: 10,
  },
  shieldPulseWrap: {
    padding: 2,
  },
  systemIcon: {
    width: 14,
    height: 14,
    tintColor: '#3B82F6',
  },
  systemBrandText: {
    color: 'rgba(255,255,255,0.9)',
    fontSize: 10,
    fontFamily: FONTS.bold,
    letterSpacing: 0.8,
  },
  identityCode: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: FONTS.bold,
  },
  profileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 5,
  },
  profileInfoSide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  avatarWrapperLarge: {
    position: 'relative',
  },
  empAvatarLarge: {
    width: 64,
    height: 64,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  statusDotLarge: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 13,
    height: 13,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#070B1E',
  },
  profileTextSide: {
    justifyContent: 'center',
  },
  portalLabel: {
    color: '#3B82F6',
    fontSize: 9,
    fontFamily: FONTS.bold,
    letterSpacing: 1.5,
  },
  empNameLarge: {
    color: '#FFFFFF',
    fontSize: 22,
    fontFamily: FONTS.bold,
    marginTop: 2,
  },
  notifBtnPremium: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#0B1526',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  bellIconLarge: {
    width: 24,
    height: 24,
    tintColor: '#FFFFFF',
  },
  notifDotPremium: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
    borderWidth: 1.5,
    borderColor: '#0B1526',
  },
  // --- PARTNER PREMIUM ADDITIONS ---
  partnerHeaderContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 5,
  },
  partnerInfoSide: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 15,
  },
  partnerNameText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: FONTS.bold,
    marginTop: 2,
  },
  rightIconsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  partnerWelcomeSection: {
    paddingHorizontal: 22,
    paddingTop: 20,
    paddingBottom: 25,
  },
  welcomeTextSmall: {
    color: '#FFFFFF',
    fontSize: 28,
    fontFamily: FONTS.bold,
    letterSpacing: -0.5,
  },
  workspaceHeaderMin: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 35,
  },
  workspaceTitleMin: {
    color: '#FFFFFF',
    fontSize: 26,
    fontFamily: FONTS.bold,
    letterSpacing: 1.2,
  },
  officeTextMin: {
    color: '#64748B',
    fontSize: 11,
    fontFamily: FONTS.bold,
    marginTop: 4,
  },
  sessionBadgeMin: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(245,158,11,0.15)',
  },
  sessionTextMin: {
    color: '#F59E0B',
    fontSize: 9,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  homeWhiteCardPremium: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 45,
    borderTopRightRadius: 45,
    paddingTop: 15,
    minHeight: Dimensions.get('window').height * 0.8,
  },
  cardHandlePremium: {
    width: 45,
    height: 5,
    backgroundColor: '#F1F5F9',
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 25,
  },
  gatewayHeaderBox: {
    alignItems: 'center',
    marginBottom: 30,
  },
  gateTitlePremium: {
    color: '#0F172A',
    fontSize: 20,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  gateSubPremium: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: FONTS.semiBold,
    marginTop: 5,
    letterSpacing: 0.8,
  },
  commissionWrapperPremium: {
    paddingHorizontal: 20,
    marginBottom: 25,
  },
  snowPremiumCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 35,
    padding: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 10,
    shadowColor: '#4F46E5',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.06,
    shadowRadius: 20,
  },
  snowCardPattern: {
    position: 'absolute',
    right: -30,
    top: -30,
    width: 140,
    height: 140,
    opacity: 0.02,
    tintColor: '#000',
  },
  snowLabel: {
    color: '#64748B',
    fontSize: 11,
    fontFamily: FONTS.bold,
    letterSpacing: 1.5,
  },
  lightCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  lightCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
  },
  liveSyncBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.08)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.15)',
  },
  syncRiseIcon: {
    width: 12,
    height: 12,
    tintColor: '#10B981',
    marginRight: 4,
  },
  syncTextSnow: {
    color: '#10B981',
    fontSize: 9,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  amountRowSnow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: 18,
    gap: 5,
  },
  currencySymbolSnow: {
    color: '#1E293B',
    fontSize: 24,
    fontFamily: FONTS.bold,
  },
  snowAmount: {
    color: '#0F172A',
    fontSize: 52,
    fontFamily: FONTS.bold,
  },
  snowSubText: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  ledgerBtnSnow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  ledgerBtnText: {
    color: '#3B82F6',
    fontSize: 12,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  ledgerBtnArrow: {
    color: '#3B82F6',
    fontSize: 18,
    fontFamily: FONTS.bold,
    marginTop: -2,
  },
  metricGridPremium: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 15,
    marginBottom: 30,
  },
  premiumBannerCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 6,
    shadowColor: '#F59E0B',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
  },
  bannerIconBox: {
    width: 55,
    height: 55,
    borderRadius: 18,
    backgroundColor: '#FFFBEB',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FEF3C7',
  },
  bannerIcon: {
    width: 24,
    height: 24,
    tintColor: '#D97706',
  },
  bannerContent: {
    flex: 1,
    marginLeft: 15,
  },
  bannerTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  bannerSub: {
    color: '#94A3B8',
    fontSize: 10,
    fontFamily: FONTS.semiBold,
    marginTop: 2,
  },
  bannerValueBox: {
    paddingHorizontal: 12,
  },
  bannerValue: {
    color: '#D97706',
    fontSize: 28,
    fontFamily: FONTS.bold,
  },
  bannerArrowBox: {
    marginLeft: 5,
  },
  bannerArrow: {
    color: '#CBD5E1',
    fontSize: 24,
    fontFamily: FONTS.bold,
    marginTop: -2,
  },
  protocolsSectionSnow: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  protocolHeadingSnow: {
    color: '#94A3B8',
    fontSize: 11,
    fontFamily: FONTS.bold,
    letterSpacing: 2,
    marginBottom: 18,
    paddingLeft: 5,
  },
  protocolGridSnow: {
    flexDirection: 'row',
    gap: 15,
  },
  protocolCardSnow: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 30,
    padding: 24,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#4F46E5', /* using a subtle mix color */
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 15,
  },
  protocolIconCircle: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: '#F5F3FF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EDE9FE',
    marginBottom: 12,
  },
  protocolPlus: {
    color: '#7C3AED',
    fontSize: 26,
    fontFamily: FONTS.medium,
  },
  protocolIconImg: {
    width: 20,
    height: 20,
  },
  protocolTitleSnow: {
    color: '#1E293B',
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  protocolSubSnow: {
    color: '#94A3B8',
    fontSize: 9,
    fontFamily: FONTS.medium,
    marginTop: 2,
  },
  footerSnow: {
    paddingHorizontal: 20,
    paddingBottom: 50,
  },
  footerInnerSnow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 24,
    borderRadius: 25,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  secureIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
  },
  secureIconImg: {
    width: 20,
    height: 20,
    tintColor: '#64748B',
  },
  footerTitleSnow: {
    color: '#475569',
    fontSize: 12,
    fontFamily: FONTS.bold,
  },
  footerDescSnow: {
    color: '#94A3B8',
    fontSize: 9,
    fontFamily: FONTS.regular,
    marginTop: 3,
  },
  applicationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
  },
  appIconBox: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  appIcon: {
    width: 20,
    height: 20,
  },
  appTitle: {
    color: '#0F172A',
    fontSize: 14,
    fontFamily: FONTS.bold,
  },
  appSub: {
    color: '#94A3B8',
    fontSize: 10,
    fontFamily: FONTS.bold,
    marginTop: 2,
  },
  statusTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  statusTagText: {
    fontSize: 9,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
  },
  viewAllText: {
    color: COLORS.primary,
    fontSize: 11,
    fontFamily: FONTS.bold,
  },
  checkReportBtnPremium: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  checkReportTextPremium: {
    color: '#fff',
    fontSize: 10,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 1.5,
  },
  checkReportArrow: {
    color: '#fff',
    fontSize: 18,
    marginLeft: 6,
    marginTop: -2,
    fontFamily: 'Poppins-Bold',
  },
});
