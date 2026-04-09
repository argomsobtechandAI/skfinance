import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Image,
  Alert
} from 'react-native';
import COLORS from '../constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CreateLoan1({ navigation, route }) {
  const { 
    loanType,
    loanSubtitle,
    loanColor,
    step1Data 
  } = route?.params || {};
  
  const [formData, setFormData] = useState({
    employmentStatus: 'Salaried',
    monthlyIncome: '',
    employerName: '',
    existingEmis: '',
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleNext = () => {
    if (!formData.monthlyIncome.trim() || !formData.employerName.trim()) {
      Alert.alert('Incomplete Details', 'Please fill in all the details to proceed.');
      return;
    }

    if (isNaN(formData.monthlyIncome) || Number(formData.monthlyIncome) <= 0) {
      Alert.alert('Invalid Input', 'Monthly Income must be a valid number');
      return;
    }

    if (formData.existingEmis && isNaN(formData.existingEmis)) {
       Alert.alert('Invalid Input', 'Existing EMIs must be a valid number');
       return;
    }

    navigation.navigate('CreateLoan2', { 
      ...route.params,
      step2Data: formData 
    });
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent}>
            
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                <Image source={require("../assets/back.png")} style={styles.backIcon} />
              </TouchableOpacity>
              <View style={styles.headerContent}>
                <Text style={styles.headerTitle}>EMPLOYMENT DETAILS</Text>
                <View style={styles.stepIndicator}>
                  <Text style={styles.stepText}>STEP 2 OF 4</Text>
                  <View style={styles.stepLine} />
                </View>
              </View>
              <View style={styles.placeholder} />
            </View>

            <View style={styles.content}>

              {/* Employment Status */}
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>EMPLOYMENT STATUS</Text>
                <View style={styles.row}>
                  {['Salaried', 'Self-Employed'].map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.chip,
                        formData.employmentStatus === status && { backgroundColor: loanColor, borderColor: loanColor }
                      ]}
                      onPress={() => handleInputChange('employmentStatus', status)}
                    >
                      <Text style={[
                        styles.chipText,
                        formData.employmentStatus === status && { color: COLORS.white }
                      ]}>
                        {status.toUpperCase()}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Employer Info */}
              <View style={styles.section}>
                <View style={styles.inputCard}>
                  <Text style={styles.inputLabel}>EMPLOYER / BUSINESS NAME</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Enter employer name"
                    placeholderTextColor={COLORS.gray}
                    value={formData.employerName}
                    onChangeText={(text) => handleInputChange('employerName', text)}
                  />
                </View>
              </View>

              {/* Financials */}
              <View style={styles.section}>
                <View style={styles.inputCard}>
                  <Text style={styles.inputLabel}>MONTHLY INCOME (₹)</Text>
                  <View style={styles.inputContainer}>
                     <Text style={[styles.currencyText, { color: loanColor }]}>₹</Text>
                    <TextInput
                      style={[styles.textInput, styles.amountInput]}
                      placeholder="0.00"
                      placeholderTextColor={COLORS.gray}
                      value={formData.monthlyIncome}
                      onChangeText={(text) => handleInputChange('monthlyIncome', text)}
                      keyboardType="decimal-pad"
                    />
                  </View>
                </View>

                <View style={[styles.inputCard, { marginTop: 16 }]}>
                  <Text style={styles.inputLabel}>EXISTING EMIs (₹)</Text>
                  <View style={styles.inputContainer}>
                     <Text style={[styles.currencyText, { color: loanColor }]}>₹</Text>
                    <TextInput
                      style={[styles.textInput, styles.amountInput]}
                      placeholder="0.00"
                      placeholderTextColor={COLORS.gray}
                      value={formData.existingEmis}
                      onChangeText={(text) => handleInputChange('existingEmis', text)}
                      keyboardType="decimal-pad"
                    />
                  </View>
                </View>
              </View>

              {/* Next Button */}
              <TouchableOpacity
                style={[styles.submitButton, { backgroundColor: loanColor }]}
                onPress={handleNext}
              >
                <Text style={styles.submitButtonText}>NEXT STEP</Text>
              </TouchableOpacity>

            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.backgroundAlt },
  scrollContent: { flexGrow: 1 },
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 15,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  backButton: { padding: 8 },
  backIcon: { height: 18, width: 18, tintColor: COLORS.white },
  placeholder: { width: 44 },
  headerContent: { alignItems: 'center', flex: 1 },
  headerTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 4,
  },
  stepIndicator: { alignItems: 'center' },
  stepText: { color: COLORS.gray, fontSize: 12, fontFamily: 'Poppins-Regular', marginBottom: 4 },
  stepLine: { width: 60, height: 2, backgroundColor: COLORS.border },
  content: { padding: 16 },
  section: { marginBottom: 24 },
  sectionTitle: { color: COLORS.white, fontSize: 14, fontFamily: 'Poppins-SemiBold', marginBottom: 12 },
  row: { flexDirection: 'row', gap: 12 },
  chip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.gray,
    alignItems: 'center',
    backgroundColor: COLORS.card,
  },
  chipText: { color: COLORS.gray, fontSize: 12, fontFamily: 'Poppins-SemiBold' },
  inputCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 16,
    borderWidth: 0.6,
    borderColor: COLORS.border,
  },
  inputLabel: {
    color: COLORS.gray,
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    marginBottom: 8,
  },
  textInput: {
    flex: 1,
    color: COLORS.darkText,
    fontSize: 16,
    fontFamily: 'Poppins-Regular',
    paddingVertical: 12, // Increased padding
    minHeight: 50, // Ensure minimum height for touch target
  },// Changed from width: "100%" to flex: 1
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingBottom: 4,
  },
  amountInput: { fontSize: 24, fontFamily: 'Poppins-SemiBold' },
   currencyText: {
    fontSize: 20,
    fontFamily: 'Poppins-SemiBold',
    marginRight: 8,
  },
  submitButton: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: { color: COLORS.white, fontSize: 16, fontFamily: 'Poppins-SemiBold' },
});