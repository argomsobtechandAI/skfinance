import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Image,
  StatusBar,
  ScrollView,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import COLORS from '../../constants/colors';
import { FONTS } from '../../constants/fonts';
import { useAuth } from '../../constants/AuthContext';

const { width } = Dimensions.get('window');

export default function Instant1({ navigation }) {
  const { userRole } = useAuth();
  const [mobile, setMobile] = useState('');
  const [income, setIncome] = useState('');
  const [city, setCity] = useState('');
  const [errors, setErrors] = useState({});

  React.useEffect(() => {
    fetchStoredMobile();
  }, []);

  const fetchStoredMobile = async () => {
    try {
      const storedMobile = await AsyncStorage.getItem('user_mobile') || await AsyncStorage.getItem('user_phone');
      if (storedMobile) setMobile(storedMobile);
    } catch (e) {
      console.log('Error fetching stored mobile', e);
    }
  };

  const validateAndProceed = () => {
    let newErrors = {};

    if (!mobile || mobile.length < 10) {
      newErrors.mobile = 'VALID MOBILE NUMBER REQUIRED';
    }

    if (!income || Number(income) < 15000) {
      newErrors.income = 'MINIMUM INCOME ₹ 15,000 REQUIRED';
    }

    if (!city.trim()) {
      newErrors.city = 'CITY NODE IS REQUIRED';
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length === 0) {
      navigation.navigate('InstantKyc', {
        mobile,
        income,
        city,
        loan_type: 'instant',
      });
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
              <View style={styles.shieldWrap}>
                <Image source={require('../../assets/security.png')} style={styles.systemIcon} />
              </View>
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • SECURE ACCESS</Text>
            </View>
            <Text style={styles.identityCode}>TYPE: EXPRESS</Text>
          </View>

          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image source={require('../../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>PROFILE SETUP</Text>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </View>

      {/* WHITE CARD CONTENT */}
      <View style={styles.whiteCard}>
        <View style={styles.cardHandle} />

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.formContent}>
            {/* MOBILE */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>SECURE MOBILE NODE</Text>
              <View style={[styles.inputWrapper, errors.mobile && styles.inputError]}>
                <Text style={styles.prefix}>+91</Text>
                <TextInput
                  value={mobile}
                  onChangeText={setMobile}
                  keyboardType="numeric"
                  placeholder="98765 43210"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                  maxLength={10}
                />
                <Image source={require('../../assets/smartphone.png')} style={styles.fieldIcon} />
              </View>
              {errors.mobile && <Text style={styles.errorText}>{errors.mobile}</Text>}
            </View>

            {/* INCOME */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>MONTHLY YIELD (INCOME)</Text>
              <View style={[styles.inputWrapper, errors.income && styles.inputError]}>
                <Text style={styles.prefix}>₹</Text>
                <TextInput
                  value={income}
                  onChangeText={setIncome}
                  keyboardType="number-pad"
                  placeholder="0"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                />
                <Image source={require('../../assets/rise.png')} style={styles.fieldIcon} />
              </View>
              {errors.income && <Text style={styles.errorText}>{errors.income}</Text>}
            </View>

            {/* CITY */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>OPERATIONAL CITY</Text>
              <View style={[styles.inputWrapper, errors.city && styles.inputError]}>
                <TextInput
                  value={city}
                  onChangeText={setCity}
                  placeholder="ENTER CITY NAME"
                  placeholderTextColor="#94A3B8"
                  style={styles.input}
                />
                <Image source={require('../../assets/location.png')} style={styles.fieldIcon} />
              </View>
              {errors.city && <Text style={styles.errorText}>{errors.city}</Text>}
            </View>
          </View>

          {/* CTA - Now inside ScrollView */}
          <View style={{ paddingHorizontal: 20, paddingBottom: 30, marginTop: 20 }}>
            <TouchableOpacity style={styles.ctaBtn} onPress={validateAndProceed} activeOpacity={0.8}>
              <Text style={styles.ctaText}>FETCH PRE-APPROVAL</Text>
              <View style={styles.arrowCircle}>
                <Text style={styles.btnArrow}>→</Text>
              </View>
            </TouchableOpacity>
          </View>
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
  shieldWrap: { padding: 2 },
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
    marginBottom: 30,
  },
  formContent: {
    paddingHorizontal: 25,
  },
  inputGroup: {
    marginBottom: 25,
  },
  label: {
    color: '#64748B',
    fontSize: 10,
    fontFamily: FONTS.bold,
    letterSpacing: 1.5,
    marginBottom: 10,
    marginLeft: 5,
  },
  inputWrapper: {
    height: 64,
    borderRadius: 20,
    backgroundColor: '#F8FAFC',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#F1F5F9',
  },
  inputError: {
    borderColor: '#EF4444',
    backgroundColor: '#FFF5F5',
  },
  prefix: {
    color: '#0F172A',
    fontSize: 16,
    fontFamily: FONTS.bold,
    marginRight: 10,
  },
  input: {
    flex: 1,
    color: '#0F172A',
    fontSize: 16,
    fontFamily: FONTS.semiBold,
    height: '100%',
  },
  fieldIcon: {
    width: 20,
    height: 20,
    tintColor: '#CBD5E1',
    marginLeft: 10,
  },
  errorText: {
    marginTop: 6,
    color: '#EF4444',
    fontSize: 10,
    fontFamily: FONTS.bold,
    letterSpacing: 0.5,
    marginLeft: 5,
  },
  footer: {
    marginTop: 'auto',
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
  },
  ctaBtn: {
    height: 65,
    borderRadius: 22,
    backgroundColor: '#3B82F6',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 15,
    gap: 15,
  },
  ctaText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: FONTS.bold,
    letterSpacing: 1.5,
  },
  arrowCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnArrow: {
    color: '#FFFFFF',
    fontSize: 18,
    fontFamily: FONTS.bold,
    marginTop: -2,
  },
});
