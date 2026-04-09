import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  Image,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert
} from 'react-native';
import COLORS from '../constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CreateLoan({ navigation, route }) {
  const {
    loanType = 'PERSONAL LOAN',
    loanColor = COLORS.primary,
    editItem = null
  } = route?.params || {};

  const [formData, setFormData] = React.useState({
    customerName: editItem ? editItem.customer_name : '',
    mobileNumber: editItem ? editItem.mobile_number : '',
    monthlyYield: editItem ? editItem.monthly_yield?.toString() : '',
    city: editItem ? editItem.city : '',
  });

  React.useEffect(() => {
    if (editItem) {
      setFormData({
        customerName: editItem.customer_name,
        mobileNumber: editItem.mobile_number,
        monthlyYield: editItem.monthly_yield?.toString(),
        city: editItem.city,
      });
    }
  }, [editItem]);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleInitializeLead = () => {
    // VALIDATION
    if (!formData.customerName.trim() || !formData.mobileNumber.trim() || !formData.city.trim()) {
      Alert.alert('Incomplete Entry', 'Please authenticate all identity nodes (Name, Mobile, City) to proceed.');
      return;
    }

    if (formData.mobileNumber.length !== 10 || isNaN(formData.mobileNumber)) {
      Alert.alert('Invalid Identity', 'Customer mobile node must be a valid 10-digit numeric sequence.');
      return;
    }

    // Check loan type for routing
    const vehicleLoans = ['CAR LOAN', 'BIKE LOAN', 'CV LOAN'];

    if (vehicleLoans.includes(loanType.toUpperCase())) {
      navigation.navigate('CreateLoan_Vehicle', {
        ...route.params,
        step1Data: formData,
        editItem // Pass it through
      });
    } else {
      // For Instant/Personal, go to Vault (CreateLoan2)
      // Note: Skipping employment details as per user's prototype description
      navigation.navigate('CreateLoan2', {
        ...route.params,
        step1Data: formData,
        editItem // Pass it through
      });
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
          <Text style={styles.headerTitle}>FIELD ENTRY</Text>
          <View style={{ width: 40 }} />
        </View>

        {/* WHITE CONTENT CARD */}
        <View style={styles.whiteCard}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.scrollContent}
            >
              {/* LOAN TYPE BADGE */}
              <View style={styles.typeSection}>
                <View style={[styles.typeIconBox, { backgroundColor: loanColor + '10' }]}>
                  <Image source={require('../assets/security.png')} style={[styles.typeIcon, { tintColor: loanColor }]} />
                </View>
                <View style={styles.typeTextRow}>
                  <Text style={[styles.typeTitle, { color: loanColor }]}>IDENTITY NODE</Text>
                  <Text style={styles.typeSub}>{loanType}</Text>
                </View>
              </View>

              {/* FORM FIELDS */}
              <View style={styles.formContainer}>
                <InputGroup
                  label="CUSTOMER LEGAL NAME"
                  value={formData.customerName}
                  onChangeText={(t) => handleInputChange('customerName', t)}
                  placeholder="As per Identity record"
                  icon={require('../assets/person.png')}
                />

                <InputGroup
                  label="CUSTOMER MOBILE NODE"
                  value={formData.mobileNumber}
                  onChangeText={(t) => handleInputChange('mobileNumber', t)}
                  placeholder="10-digit number"
                  keyboardType="phone-pad"
                  maxLength={10}
                  icon={require('../assets/phone.png')}
                />

                <View style={styles.rowFields}>
                  <View style={{ flex: 1, marginRight: 10 }}>
                    <InputGroup
                      label="MONTHLY YIELD"
                      value={formData.monthlyYield}
                      onChangeText={(t) => handleInputChange('monthlyYield', t)}
                      placeholder="0.00"
                      keyboardType="decimal-pad"
                      icon={require('../assets/card.png')}
                      prefix="₹"
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <InputGroup
                      label="CITY NODE"
                      value={formData.city}
                      onChangeText={(t) => handleInputChange('city', t)}
                      placeholder="E.G. PUNE"
                      icon={require('../assets/location.png')}
                    />
                  </View>
                </View>

                {/* AUTHORIZED NOTICE */}
                <View style={styles.noticeCard}>
                  <View style={styles.noticeIconBg}>
                    <Image source={require('../assets/Customer/thunder.png')} style={styles.noticeIcon} />
                  </View>
                  <Text style={styles.noticeText}>
                    AUTHORIZED FIELD_SALES_AGENT NODE. YOU ARE AUTHORIZED TO CAPTURE DOCUMENTS ON BEHALF OF THE CUSTOMER.
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={handleInitializeLead}
                  style={styles.initBtn}
                >
                  <Text style={styles.initBtnText}>INITIALIZE LEAD</Text>
                  <Image source={require('../assets/next.png')} style={styles.btnArrow} />
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </SafeAreaView>
    </>
  );
}

const InputGroup = ({ label, value, onChangeText, placeholder, icon, prefix, ...props }) => (
  <View style={styles.inputGroup}>
    <Text style={styles.label}>{label}</Text>
    <View style={styles.inputWrapper}>
      <View style={styles.iconBg}>
        <Image source={icon} style={styles.inputIcon} />
      </View>
      {prefix && <Text style={styles.prefix}>{prefix}</Text>}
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
  scrollContent: { paddingBottom: 50 },
  typeSection: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 25, marginTop: 30 },
  typeIconBox: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  typeIcon: { width: 22, height: 22 },
  typeTextRow: { marginLeft: 15 },
  typeTitle: { fontSize: 18, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  typeSub: { color: '#94A3B8', fontSize: 12, fontFamily: 'Poppins-Bold', marginTop: -2 },
  formContainer: { paddingHorizontal: 25, marginTop: 35 },
  inputGroup: { marginBottom: 20 },
  label: { color: '#64748B', fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1, marginBottom: 10, marginLeft: 5 },
  inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: '#F1F5F9' },
  iconBg: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 12, elevation: 1 },
  inputIcon: { width: 14, height: 14, tintColor: '#94A3B8' },
  prefix: { color: '#1E293B', fontSize: 14, fontFamily: 'Poppins-SemiBold', marginRight: 5 },
  input: { flex: 1, color: '#0F172A', fontSize: 14, fontFamily: 'Poppins-SemiBold', paddingVertical: 12 },
  rowFields: { flexDirection: 'row' },
  noticeCard: { flexDirection: 'row', backgroundColor: '#F8FAFC', borderRadius: 25, padding: 20, marginTop: 10, marginBottom: 30, borderWidth: 1, borderColor: '#F1F5F9' },
  noticeIconBg: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  noticeIcon: { width: 16, height: 16, tintColor: '#FACC15' },
  noticeText: { flex: 1, color: '#64748B', fontSize: 10, fontFamily: 'Poppins-Bold', lineHeight: 16, letterSpacing: 0.5 },
  initBtn: {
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
  initBtnText: { color: '#FFF', fontSize: 14, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
  btnArrow: { width: 14, height: 14, tintColor: '#FFF', marginLeft: 10 },
});