import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StatusBar,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
  Modal
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import COLORS from '../../constants/colors';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { useAuth } from '../../constants/AuthContext';
import client from '../../api/client';
import { BASE_URL, STORAGE_URL } from '../../constants/api';
import { getMyLoans } from '../../api/loan';
import { validateDocument } from '../../utils/documentValidator';

export default function ProfileScreen() {
  const { logout } = useAuth();
  const navigation = useNavigation();
  const route = useRoute();
  const [profile, setProfile] = useState(null);
  const [imageLoading, setImageLoading] = useState(false);
  const [loading, setLoading] = useState(true);
  const [perfModal, setPerfModal] = useState(false);
  const [compModal, setCompModal] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [loanCount, setLoanCount] = useState(0);
  const [walletBalance, setWalletBalance] = useState(0);

  const role = route?.params?.role;

  useEffect(() => {
    fetchProfileData();
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      fetchProfileData();
      if (role === 'CUSTOMER') {
        fetchCustomerData();
      }
    }, [role])
  );

  const fetchCustomerData = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      // Fetch Loan Count
      const loanRes = await getMyLoans();
      setLoanCount(loanRes.loans?.length || 0);

      // Fetch Wallet Balance
      const walletRes = await axios.get(`${BASE_URL}/wallet`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (walletRes.data.success) {
        setWalletBalance(walletRes.data.available_liquidity || 0);
      }
    } catch (error) {
      console.log('Error fetching customer profile stats:', error);
    }
  };

  const getReverseGeocode = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`,
        {
          headers: {
            'User-Agent': 'ShreejiFinanceApp/1.0',
          },
        }
      );
      const data = await response.json();
      return data.display_name || null;
    } catch (error) {
      console.log('Reverse Geocoding Error:', error);
      return null;
    }
  };

  const fetchProfileData = async () => {
    // Add a safety timeout to prevent infinite loading
    const timeoutId = setTimeout(() => {
      if (loading) setLoading(false);
    }, 15000); // 15 seconds safety break

    try {
      setLoading(true);
      console.log('📡 ProfileScreen fetching profile...');
      const response = await client.get('/user/profile');
      console.log('✅ ProfileScreen Response:', response.data);

      if (response.data) {
        const userData = response.data.profile || response.data.user || response.data;

        // Auto-fix Lat/Long address if found
        if (userData.address && userData.address.includes('Lat:')) {
          const matches = userData.address.match(/Lat:\s*([-\d.]+),\s*Long:\s*([-\d.]+)/);
          if (matches && matches[1] && matches[2]) {
            const realAddr = await getReverseGeocode(matches[1], matches[2]);
            if (realAddr) userData.address = realAddr;
          }
        }

        setProfile(userData);
        // Save name to AsyncStorage for fallback
        if (userData.name) {
          await AsyncStorage.setItem('user_name', userData.name);
        }
      }
    } catch (error) {
      console.error('❌ Profile fetch error:', error.response?.data || error.message);
      // Try to load cached name if available
      const cachedName = await AsyncStorage.getItem('user_name');
      if (cachedName && !profile) {
        setProfile({ name: cachedName });
      }
    } finally {
      clearTimeout(timeoutId);
      setLoading(false);
    }
  };

  const handleUpdateImage = () => {
    Alert.alert(
      'Update Profile Picture',
      'Choose an option',
      [
        { text: 'Take Photo', onPress: takePhoto },
        { text: 'Choose from Gallery', onPress: pickImage },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const takePhoto = async () => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) return;
    }

    launchCamera({ mediaType: 'photo', quality: 0.8 }, (response) => {
      if (response.assets && response.assets[0]) {
        uploadImage(response.assets[0].uri, response.assets[0]);
      }
    });
  };

  const pickImage = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, (response) => {
      if (response.assets && response.assets[0]) {
        uploadImage(response.assets[0].uri, response.assets[0]);
      }
    });
  };

  const uploadImage = async (imageUri, imageAsset) => {
    try {
      setImageLoading(true);
      const formData = new FormData();
      formData.append('image', {
        uri: imageUri,
        type: imageAsset.type || 'image/jpeg',
        name: imageAsset.fileName || `profile_${Date.now()}.jpg`,
      });

      const response = await client.post('/user/updateProfileImage', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.avatar_url || response.data.profile?.avatar_url) {
        const newUrl = response.data.avatar_url || response.data.profile.avatar_url;
        setProfile(prev => ({ ...prev, avatar_url: `${newUrl}?t=${Date.now()}` }));
        Alert.alert('Success', 'Profile picture updated!');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to upload image');
    } finally {
      setImageLoading(false);
    }
  };

  const handleDocUpload = (type) => {
    Alert.alert(
      'Upload Document',
      `Choose source for ${type.replace('_', ' ')}`,
      [
        { text: 'Camera', onPress: () => takeDocPhoto(type) },
        { text: 'Gallery', onPress: () => pickDocImage(type) },
        { text: 'Cancel', style: 'cancel' },
      ],
      { cancelable: true }
    );
  };

  const takeDocPhoto = async (type) => {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);
      if (granted !== PermissionsAndroid.RESULTS.GRANTED) return;
    }
    launchCamera({ mediaType: 'photo', quality: 0.8 }, (response) => {
      if (response.assets && response.assets[0]) {
        processAndValidateDoc(response.assets[0], type);
      }
    });
  };

  const pickDocImage = (type) => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, (response) => {
      if (response.assets && response.assets[0]) {
        processAndValidateDoc(response.assets[0], type);
      }
    });
  };

  const processAndValidateDoc = async (asset, type) => {
    try {
      setUploadingDoc(true);
      // Validating document like in Lead Creation
      const result = await validateDocument(type.toLowerCase(), asset.uri);

      if (!result.valid) {
        Alert.alert('Invalid Document', result.message);
        return;
      }

      // Proceed with upload if valid
      uploadDocument(asset.uri, asset, type);
    } catch (e) {
      Alert.alert('Scan Error', 'Could not validate the document. Please try again.');
    } finally {
      setUploadingDoc(false);
    }
  };

  const uploadDocument = async (uri, asset, type) => {
    try {
      setUploadingDoc(true);
      const formData = new FormData();
      formData.append('file', {
        uri: uri,
        type: asset.type || 'image/jpeg',
        name: asset.fileName || `${type}_${Date.now()}.jpg`,
      });
      formData.append('type', type);

      const response = await client.post('/user/documents/upload', formData);

      if (response.data.path) {
        Alert.alert('Success', 'Document uploaded and verified successfully!');
        fetchProfileData(); // Refresh compliance status
      }
    } catch (error) {
      console.log('Doc upload error:', error.response?.data || error);
      const errorMsg = error.response?.data?.error || error.response?.data?.message || 'Failed to upload document. Please check your network connection.';
      Alert.alert('Upload Error', errorMsg);
    } finally {
      setUploadingDoc(false);
    }
  };

  const getRoleBadge = () => {
    switch (role) {
      case 'PARTNER': return { text: 'GLOBAL PARTNER', bg: COLORS.primaryDark, color: COLORS.accent };
      case 'EMPLOYEE': return { text: 'AUTHORIZED IDENTITY', bg: '#1E293B', color: '#94A3B8' };
      default: return { text: 'ELITE MEMBER', bg: COLORS.goldBg, color: COLORS.gold };
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={{ color: '#64748B', marginTop: 15, fontFamily: 'Poppins-Medium' }}>SYNCING IDENTITY...</Text>

        <TouchableOpacity
          onPress={logout}
          style={{ marginTop: 40, padding: 15, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.05)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' }}
        >
          <Text style={{ color: COLORS.error, fontSize: 13, fontFamily: 'Poppins-Bold' }}>TERMINATE SESSION</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const badge = getRoleBadge();

  const getProfileImageUrl = () => {
    if (profile?.avatar_url) {
      if (profile.avatar_url.startsWith('http')) return profile.avatar_url;
      return `${STORAGE_URL}/${profile.avatar_url}`;
    }
    return 'https://i.pravatar.cc/150';
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />
      <SafeAreaView style={styles.container} edges={['top']}>
        {/* TOP PROFILE HEADER (DARK) */}
        <View style={styles.darkHeader}>
          <View style={styles.headerTopRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerIconBtn}>
              <Image source={require('../../assets/back.png')} style={styles.headerIcon} />
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => navigation.navigate('UpdateProfile', { profile, role })}
              style={styles.modifyPill}
            >
              <Text style={styles.modifyText}>EDIT PROFILE</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.profileHero}>
            <TouchableOpacity onPress={handleUpdateImage} style={styles.avatarContainer}>
              <Image
                source={{ uri: getProfileImageUrl() }}
                style={styles.avatar}
              />

            </TouchableOpacity>

            <Text style={styles.userName}>{(profile?.name || profile?.full_name || 'USER').toUpperCase()}</Text>
            <View style={[styles.badgePill, { backgroundColor: badge.bg }]}>
              <Text style={[styles.badgeText, { color: badge.color }]}>{badge.text}</Text>
            </View>
          </View>
        </View>

        {/* WHITE CONTENT CARD */}
        <View style={styles.whiteCard}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
            <Text style={styles.sectionTitle}>CONTACT IDENTITY</Text>

            <View style={styles.contactCard}>
              <View style={styles.contactItem}>
                <View style={[styles.iconWrap, { backgroundColor: '#EEF2FF' }]}>
                  <Image source={require('../../assets/telephone.png')} style={styles.contactIcon} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>PHONE NUMBER</Text>
                  <Text style={styles.infoValue}>{profile?.phone || 'N/A'}</Text>
                </View>
              </View>

              <View style={styles.contactItem}>
                <View style={[styles.iconWrap, { backgroundColor: '#F0FDF4' }]}>
                  <Image source={require('../../assets/email.png')} style={styles.contactIcon} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>EMAIL ADDRESS</Text>
                  <Text style={styles.infoValue}>{profile?.email || 'N/A'}</Text>
                </View>
              </View>

              <View style={styles.contactItem}>
                <View style={[styles.iconWrap, { backgroundColor: '#FFFBEB' }]}>
                  <Image source={require('../../assets/location.png')} style={styles.contactIcon} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>PERMANENT ADDRESS</Text>
                  <Text style={styles.infoValue} numberOfLines={2}>{profile?.address || 'N/A'}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>BANKING DETAILS</Text>

            <View style={styles.contactCard}>
              <View style={styles.contactItem}>
                <View style={[styles.iconWrap, { backgroundColor: '#EEF2FF' }]}>
                  <Image source={require('../../assets/card.png')} style={styles.contactIcon} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>BANK NAME</Text>
                  <Text style={styles.infoValue}>{profile?.bank_name || 'N/A'}</Text>
                </View>
              </View>

              <View style={styles.contactItem}>
                <View style={[styles.iconWrap, { backgroundColor: '#F0FDF4' }]}>
                  <Image source={require('../../assets/edit.png')} style={styles.contactIcon} />
                </View>
                <View>
                  <Text style={styles.infoLabel}>ACCOUNT NUMBER</Text>
                  <Text style={styles.infoValue}>{profile?.account_number || 'N/A'}</Text>
                </View>
              </View>

              <View style={styles.contactItem}>
                <View style={[styles.iconWrap, { backgroundColor: '#FFFBEB' }]}>
                  <Image source={require('../../assets/clipboard.png')} style={styles.contactIcon} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.infoLabel}>IFSC CODE</Text>
                  <Text style={styles.infoValue}>{profile?.ifsc_code || 'N/A'}</Text>
                </View>
              </View>
            </View>

            <Text style={styles.sectionTitle}>ACCOUNT PRIVILEGES</Text>

            <View style={styles.operationsList}>
              {role === 'CUSTOMER' && (
                <>
                  <OperationItem
                    icon={require('../../assets/card.png')}
                    title="Financial Portfolio"
                    subtitle={`${loanCount} Active Protocols`}
                    onPress={() => navigation.navigate('MyLoans')}
                  />
                  <OperationItem
                    icon={require('../../assets/time.png')}
                    title="Transaction Ledger"
                    subtitle={`Balance: ₹${walletBalance?.toLocaleString('en-IN')}`}
                    onPress={() => navigation.navigate('Wallet')}
                  />
                </>
              )}
              {role === 'EMPLOYEE' && (
                <>
                  <OperationItem
                    icon={require('../../assets/clipboard.png')}
                    title="Performance Node"
                    subtitle="KPIs & field reports"
                    onPress={() => setPerfModal(true)}
                  />
                  <OperationItem
                    icon={require('../../assets/edit.png')}
                    title="Compliance Sync"
                    subtitle="Audit check logs"
                    onPress={() => setCompModal(true)}
                  />
                </>
              )}
              {role === 'PARTNER' && (
                <>
                  <OperationItem
                    icon={require('../../assets/card.png')}
                    title="Commission Tracker"
                    subtitle="Earnings & Payouts"
                    onPress={() => navigation.navigate('Wallet')}
                  />
                  <OperationItem
                    icon={require('../../assets/time.png')}
                    title="Referral Logs"
                    subtitle="Client Tracking"
                    onPress={() => navigation.navigate('Leads')}
                  />
                </>
              )}
              <TouchableOpacity onPress={logout} style={styles.logoutBtn}>
                <Image source={require('../../assets/lock.png')} style={styles.logoutIcon} />
                <Text style={styles.logoutText}>TERMINATE SESSION</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>

        {/* PERFORMANCE MODAL */}
        <Modal visible={perfModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Performance Metrics</Text>
              <Text style={styles.modalSub}>Real-time KPI analysis for your node.</Text>

              <View style={styles.perfGrid}>
                <View style={styles.perfBox}>
                  <Text style={styles.perfLabel}>TOTAL LEADS</Text>
                  <Text style={styles.perfValue}>{profile?.performance?.total_leads || 0}</Text>
                </View>
                <View style={styles.perfBox}>
                  <Text style={styles.perfLabel}>CONVERSION</Text>
                  <Text style={styles.perfValue}>{profile?.performance?.conversion_rate || '0%'}</Text>
                </View>
                <View style={[styles.perfBox, { borderBottomWidth: 0 }]}>
                  <Text style={styles.perfLabel}>APPROVED</Text>
                  <Text style={styles.perfValue}>{profile?.performance?.approved_leads || 0}</Text>
                </View>
                <View style={[styles.perfBox, { borderBottomWidth: 0 }]}>
                  <Text style={styles.perfLabel}>EFFICIENCY</Text>
                  <Text style={styles.perfValue}>{profile?.performance?.efficiency || 'Standard'}</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.closeBtn} onPress={() => setPerfModal(false)}>
                <Text style={styles.closeBtnText}>CLOSE CONSOLE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>

        {/* COMPLIANCE MODAL */}
        <Modal visible={compModal} transparent animationType="fade">
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Compliance Status</Text>
              <Text style={styles.modalSub}>Verification logs for identity nodes.</Text>

              <View style={styles.compList}>
                <CompStatus
                  title="Aadhaar Front"
                  status={profile?.compliance?.aadhaar_front?.status || profile?.compliance?.aadhaar?.status || 'Not Uploaded'}
                  color={profile?.compliance?.aadhaar?.color || '#F59E0B'}
                  onPress={() => handleDocUpload('AADHAAR_FRONT')}
                />
                <CompStatus
                  title="Aadhaar Back"
                  status={profile?.compliance?.aadhaar_back?.status || 'Not Uploaded'}
                  color={profile?.compliance?.aadhaar?.color || '#F59E0B'}
                  onPress={() => handleDocUpload('AADHAAR_BACK')}
                />
                <CompStatus
                  title="PAN Card Sync"
                  status={profile?.compliance?.pan?.status || 'Not Uploaded'}
                  color={profile?.compliance?.pan?.color || '#F59E0B'}
                  onPress={() => handleDocUpload('PAN')}
                />
                <CompStatus
                  title="Bank Node Link"
                  status={profile?.compliance?.bank?.status || 'Not Linked'}
                  color={profile?.compliance?.bank?.color || '#F59E0B'}
                  onPress={() => handleDocUpload('BANKING_PROOF')}
                />
              </View>

              <View style={{ height: 20 }}>
                {uploadingDoc && (
                  <View style={{ alignItems: 'center' }}>
                    <ActivityIndicator color={COLORS.primary} size="small" />
                    <Text style={{ fontSize: 10, color: COLORS.primary, marginTop: 5, fontFamily: 'Poppins-Bold' }}>AI SCANNING & VERIFYING...</Text>
                  </View>
                )}
              </View>

              <TouchableOpacity style={styles.closeBtn} onPress={() => setCompModal(false)}>
                <Text style={styles.closeBtnText}>CLOSE CONSOLE</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </>
  );
}

const CompStatus = ({ title, status, color, onPress }) => (
  <TouchableOpacity style={styles.compItem} onPress={onPress}>
    <Text style={styles.compTitle}>{title}</Text>
    <View style={[styles.statusTag, { backgroundColor: color + '15' }]}>
      <Text style={[styles.statusTagName, { color: color }]}>{status}</Text>
    </View>
  </TouchableOpacity>
);

const OperationItem = ({ icon, title, subtitle, onPress }) => (
  <TouchableOpacity style={styles.opItem} onPress={onPress}>
    <View style={styles.opIconBg}>
      <Image source={icon} style={styles.opIcon} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.opTitle}>{title}</Text>
      <Text style={styles.opSub}>{subtitle}</Text>
    </View>
    <Text style={styles.opArrow}>›</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  centered: { justifyContent: 'center', alignItems: 'center' },
  darkHeader: { paddingHorizontal: 20, paddingBottom: 30 },
  headerTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 10 },
  headerIconBtn: { width: 40, height: 40, justifyContent: 'center' },
  headerIcon: { width: 20, height: 20, tintColor: '#FFF' },
  modifyPill: { backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  modifyText: { color: '#FFF', fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  profileHero: { alignItems: 'center', marginTop: 10 },
  avatarContainer: { position: 'relative' },
  avatar: { width: 100, height: 100, borderRadius: 30, borderWidth: 3, borderColor: COLORS.primary + '44' },
  cameraBadge: { position: 'absolute', bottom: -5, right: -5, backgroundColor: COLORS.primary, width: 32, height: 32, borderRadius: 10, justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: '#070B1E' },
  cameraIcon: { width: 14, height: 14, tintColor: '#FFF' },
  userName: { color: '#FFF', fontSize: 22, fontFamily: 'Poppins-Bold', marginTop: 15 },
  badgePill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, marginTop: 8 },
  badgeText: { fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  whiteCard: { flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, marginTop: 10, paddingHorizontal: 25, paddingTop: 35 },
  sectionTitle: { color: COLORS.gray, fontSize: 11, fontFamily: 'Poppins-Bold', letterSpacing: 2, marginBottom: 20 },
  contactCard: { backgroundColor: '#F8FAFC', borderRadius: 24, padding: 20, marginBottom: 30 },
  contactItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 15 },
  iconWrap: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  contactIcon: { width: 18, height: 18, tintColor: COLORS.primary },
  infoLabel: { color: COLORS.gray, fontSize: 10, fontFamily: 'Poppins-Bold' },
  infoValue: { color: COLORS.darkText, fontSize: 15, fontFamily: 'Poppins-Bold' },
  opItem: { flexDirection: 'row', alignItems: 'center', marginBottom: 15, backgroundColor: '#FFF', padding: 12, borderRadius: 18, borderWidth: 1, borderColor: '#F1F5F9' },
  opIconBg: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  opIcon: { width: 20, height: 20, tintColor: COLORS.gray },
  opTitle: { color: COLORS.darkText, fontSize: 15, fontFamily: 'Poppins-Bold' },
  opSub: { color: COLORS.gray, fontSize: 12, fontFamily: 'Poppins-Medium' },
  opArrow: { color: '#CBD5E1', fontSize: 20, fontFamily: 'Poppins-Bold' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 20, paddingVertical: 15, gap: 10 },
  logoutIcon: { width: 16, height: 16, tintColor: COLORS.error },
  logoutText: { color: COLORS.error, fontSize: 12, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  // Modal & Grid
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 25 },
  modalContent: { backgroundColor: '#FFF', borderRadius: 32, padding: 25, borderTopWidth: 4, borderColor: COLORS.primary },
  modalTitle: { fontSize: 22, fontFamily: 'Poppins-Bold', color: COLORS.darkText },
  modalSub: { fontSize: 14, fontFamily: 'Poppins-Medium', color: COLORS.gray, marginBottom: 20 },
  perfGrid: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 20, borderTopWidth: 1, borderLeftWidth: 1, borderColor: '#F1F5F9' },
  perfBox: { width: '50%', padding: 15, borderRightWidth: 1, borderBottomWidth: 1, borderColor: '#F1F5F9' },
  perfLabel: { fontSize: 9, fontFamily: 'Poppins-Bold', color: COLORS.gray },
  perfValue: { fontSize: 18, fontFamily: 'Poppins-Bold', color: COLORS.primary, marginTop: 5 },
  closeBtn: { backgroundColor: '#F1F5F9', height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center', marginTop: 10 },
  closeBtnText: { color: COLORS.darkText, fontSize: 13, fontFamily: 'Poppins-Bold' },
  compList: { marginBottom: 20 },
  compItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#F8FAFC' },
  compTitle: { fontSize: 13, fontFamily: 'Poppins-Medium', color: COLORS.darkText },
  statusTag: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 6 },
  statusTagName: { fontSize: 9, fontFamily: 'Poppins-Bold' },
});