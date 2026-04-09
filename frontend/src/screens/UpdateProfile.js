import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  StatusBar,
  Image,
  Alert,
  ActivityIndicator,
  ScrollView,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import COLORS from '../constants/colors';
import client from '../api/client';
import { BASE_URL, STORAGE_URL } from '../constants/api';

export default function UpdateProfile({ navigation, route }) {
  const { profile, role } = route.params || {};

  const [updating, setUpdating] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [profileData, setProfileData] = useState(profile || null);
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    address: '',
    bank_name: '',
    account_number: '',
    ifsc_code: ''
  });

  useEffect(() => {
    if (profile) {
      prefillData(profile);
    } else {
      fetchCurrentProfile();
    }
  }, [profile]);

  const prefillData = (data) => {
    setProfileData(data);
    setFormData({
      full_name: data.full_name || data.name || '',
      email: data.email || '',
      address: data.address || '',
      bank_name: data.bank_name || '',
      account_number: data.account_number || '',
      ifsc_code: data.ifsc_code || ''
    });
  };

  const fetchCurrentProfile = async () => {
    try {
      const response = await client.get('/user/profile');
      const userData = response.data.profile || response.data.user || response.data;
      prefillData(userData);
    } catch (error) {
      console.log('Error fetching profile in UpdateProfile', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = () => {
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
        setSelectedImage(response.assets[0]);
      }
    });
  };

  const pickImage = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, (response) => {
      if (response.assets && response.assets[0]) {
        setSelectedImage(response.assets[0]);
      }
    });
  };

  const handleUpdateProfile = async () => {
    try {
      setUpdating(true);
      const token = await AsyncStorage.getItem('access_token');

      if (!token) {
        Alert.alert('Error', 'Please login again');
        navigation.navigate('Login');
        return;
      }

      if (!formData.full_name?.trim()) {
        Alert.alert('Validation Error', 'Name is required');
        setUpdating(false);
        return;
      }

      if (formData.account_number && (formData.account_number.length < 9 || formData.account_number.length > 18)) {
        Alert.alert('Validation Error', 'Please enter a valid Account Number (9-18 digits)');
        setUpdating(false);
        return;
      }

      if (formData.ifsc_code && formData.ifsc_code.length !== 11) {
        Alert.alert('Validation Error', 'Please enter a valid 11-digit IFSC Code');
        setUpdating(false);
        return;
      }

      const data = new FormData();
      data.append('full_name', formData.full_name);
      data.append('email', formData.email);
      data.append('address', formData.address);
      data.append('bank_name', formData.bank_name);
      data.append('account_number', formData.account_number);
      data.append('ifsc_code', formData.ifsc_code);

      if (selectedImage) {
        data.append('avatar_url', {
          uri: selectedImage.uri,
          type: selectedImage.type || 'image/jpeg',
          name: selectedImage.fileName || `profile_${Date.now()}.jpg`,
        });
      }

      const response = await client.post(
        '/user/updateProfile',
        data,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          }
        }
      );

      Alert.alert('Success', 'Profile updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      console.error('❌ Update error:', error.response?.data || error.message);
      const errorMsg = typeof error.response?.data?.error === 'string'
        ? error.response.data.error
        : (error.response?.data?.message || 'Failed to update profile');
      Alert.alert('Update Failed', errorMsg);
    } finally {
      setUpdating(false);
    }
  };

  const getProfileImageUrl = () => {
    if (selectedImage) return selectedImage.uri;
    const currentAvatar = profileData?.avatar_url || profile?.avatar_url;
    if (currentAvatar) {
      if (currentAvatar.startsWith('http')) return currentAvatar;
      return `${STORAGE_URL}/${currentAvatar}`;
    }
    return 'https://i.pravatar.cc/150';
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
          <Text style={styles.headerTitle}>IDENTITY MANAGEMENT</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* WHITE CONTENT CARD */}
        <View style={styles.whiteCard}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
            {/* PROFILE IMAGE SECTION */}
            <View style={styles.imageSection}>
              <TouchableOpacity onPress={handleImageUpload} style={styles.avatarWrapper}>
                <Image
                  source={{ uri: getProfileImageUrl() }}
                  style={styles.avatar}
                />
                <View style={styles.cameraBadge}>
                  <Image source={require('../assets/camera.png')} style={styles.cameraIcon} />
                </View>
              </TouchableOpacity>
              <Text style={styles.imageHint}>Tap to change avatar</Text>
            </View>

            {/* INPUT FIELDS */}
            <View style={styles.formContainer}>
              <InputGroup
                label="LEGAL NAME"
                value={formData.full_name}
                onChangeText={(t) => handleInputChange('full_name', t)}
                placeholder="Enter full name"
                icon={require('../assets/edit.png')}
              />

              <InputGroup
                label="SECURE EMAIL"
                value={formData.email}
                onChangeText={(t) => handleInputChange('email', t)}
                placeholder="your@email.com"
                keyboardType="email-address"
                icon={require('../assets/email.png')}
              />

              <InputGroup
                label="PERMANENT ADDRESS"
                value={formData.address}
                onChangeText={(t) => handleInputChange('address', t)}
                placeholder="Enter address"
                multiline
                icon={require('../assets/location.png')}
              />

              <InputGroup
                label="BANK NAME"
                value={formData.bank_name}
                onChangeText={(t) => handleInputChange('bank_name', t)}
                placeholder="e.g. State Bank of India"
                icon={require('../assets/card.png')}
              />

              <InputGroup
                label="ACCOUNT NUMBER"
                value={formData.account_number}
                onChangeText={(t) => handleInputChange('account_number', t.replace(/[^0-9]/g, ''))}
                placeholder="Enter Account Number"
                keyboardType="numeric"
                maxLength={18}
                icon={require('../assets/edit.png')}
              />

              <InputGroup
                label="IFSC CODE"
                value={formData.ifsc_code}
                onChangeText={(t) => handleInputChange('ifsc_code', t.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
                placeholder="e.g. SBIN0001234"
                autoCapitalize="characters"
                maxLength={11}
                icon={require('../assets/clipboard.png')}
              />

              <View style={styles.lockedSection}>
                <Text style={styles.label}>AUTH MOBILE (READ ONLY)</Text>
                <View style={styles.lockedInput}>
                  <Text style={styles.lockedText}>{profileData?.phone || profile?.phone || 'N/A'}</Text>
                  <Image source={require('../assets/lock.png')} style={styles.lockIcon} />
                </View>
              </View>

              <TouchableOpacity
                onPress={handleUpdateProfile}
                style={[styles.saveBtn, updating && { opacity: 0.7 }]}
                disabled={updating}
              >
                {updating ? <ActivityIndicator color="#FFF" /> : <Text style={styles.saveBtnText}>COMMIT CHANGES</Text>}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </SafeAreaView>
    </>
  );
}

const InputGroup = ({ label, value, onChangeText, placeholder, icon, ...props }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.inputWrapper}>
      <View style={styles.iconBg}>
        <Image source={icon} style={styles.inputIcon} />
      </View>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        {...props}
      />
    </View>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#070B1E' },
  darkHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  backBtn: { width: 40, height: 40, justifyContent: 'center' },
  backIcon: { width: 20, height: 20, tintColor: '#FFF' },
  headerTitle: { color: '#FFF', fontSize: 16, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  whiteCard: { flex: 1, backgroundColor: '#FFF', borderTopLeftRadius: 40, borderTopRightRadius: 40, marginTop: 10 },
  imageSection: { alignItems: 'center', marginTop: 30 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 110, height: 110, borderRadius: 35, borderWidth: 4, borderColor: '#F1F5F9' },
  cameraBadge: { position: 'absolute', bottom: -5, right: -5, backgroundColor: COLORS.primary, width: 34, height: 34, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: '#FFF' },
  cameraIcon: { width: 14, height: 14, tintColor: '#FFF' },
  imageHint: { color: '#94A3B8', fontSize: 11, marginTop: 10, fontFamily: 'Poppins-Medium' },
  formContainer: { paddingHorizontal: 25, marginTop: 30 },
  inputGroup: { marginBottom: 20 },
  label: { color: '#64748B', fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1, marginBottom: 8, marginLeft: 5 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: '#F1F5F9' },
  iconBg: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 12, elevation: 1 },
  inputIcon: { width: 16, height: 16, tintColor: COLORS.primary },
  input: { flex: 1, color: '#0F172A', fontSize: 14, fontFamily: 'Poppins-SemiBold', paddingVertical: 12 },
  lockedSection: { marginBottom: 30 },
  lockedInput: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F1F5F9', borderRadius: 20, paddingHorizontal: 20, paddingVertical: 15 },
  lockedText: { color: '#94A3B8', fontSize: 14, fontFamily: 'Poppins-SemiBold' },
  lockIcon: { width: 14, height: 14, tintColor: '#CBD5E1' },
  saveBtn: { backgroundColor: COLORS.primary, paddingVertical: 18, borderRadius: 20, alignItems: 'center', elevation: 4, shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  saveBtnText: { color: '#FFF', fontSize: 15, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
});