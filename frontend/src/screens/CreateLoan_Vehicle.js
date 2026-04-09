import React, { useState, useEffect } from 'react';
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
    Modal,
    Alert
} from 'react-native';
import COLORS from '../constants/colors';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function CreateLoan_Vehicle({ navigation, route }) {
    const {
        loanType = 'CAR LOAN',
        loanColor = '#10B981',
        editItem = null
    } = route?.params || {};

    const [formData, setFormData] = useState({
        makeBrand: editItem ? (editItem.vehicle_make || '') : '',
        modelNode: editItem ? (editItem.vehicle_model || '') : '',
        mfgYear: editItem ? (editItem.mfg_year || '') : '',
        fuelProtocol: editItem ? (editItem.fuel_type || 'Diesel') : 'Diesel',
        assetValue: editItem ? (editItem.asset_value?.toString() || '') : '',
    });

    useEffect(() => {
        if (editItem) {
            setFormData({
                makeBrand: editItem.vehicle_make || '',
                modelNode: editItem.vehicle_model || '',
                mfgYear: editItem.mfg_year || '',
                fuelProtocol: editItem.fuel_type || 'Diesel',
                assetValue: editItem.asset_value?.toString() || '',
            });
        }
    }, [editItem]);

    const [showFuelModal, setShowFuelModal] = useState(false);
    const fuelOptions = ['Petrol', 'Diesel', 'CNG', 'EV'];

    // Calculated fields state
    const [policyNode, setPolicyNode] = useState({
        ltv: '75%',
        maxFunding: '₹ 0.0',
        tenure: '5Y'
    });

    useEffect(() => {
        // Calculate funding whenever asset value changes
        const val = parseFloat(formData.assetValue) || 0;
        const fundingRaw = val * 0.75; // 75% LTV

        let displayFunding = '₹ 0.0';
        if (fundingRaw >= 100000) {
            displayFunding = `₹ ${(fundingRaw / 100000).toFixed(1)}L`;
        } else if (fundingRaw > 0) {
            displayFunding = `₹ ${(fundingRaw / 1000).toFixed(0)}K`;
        }

        setPolicyNode(prev => ({
            ...prev,
            maxFunding: displayFunding
        }));
    }, [formData.assetValue]);

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));
    };

    const handleNext = () => {
        // VALIDATION
        if (!formData.makeBrand.trim() || !formData.modelNode.trim() || !formData.mfgYear.trim() || !formData.assetValue.trim()) {
            Alert.alert('Incomplete Metadata', 'Required policy fields are empty. Please input all asset specifications.');
            return;
        }

        if (formData.mfgYear.length !== 4 || isNaN(formData.mfgYear)) {
            Alert.alert('Invalid Year', 'Manufacturing year must be a 4-digit numeric value.');
            return;
        }

        navigation.navigate('CreateLoan_RC', {
            ...route.params,
            vehicleData: formData,
            editItem
        });
    };

    return (
        <>
            <StatusBar barStyle="light-content" backgroundColor="#070B1E" />
            <SafeAreaView style={styles.container} edges={['top']}>
                <View style={styles.darkHeader}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                        <Image source={require('../assets/back.png')} style={styles.backIcon} />
                    </TouchableOpacity>
                    <View style={styles.titleWrapper}>
                        <Text style={styles.headerTitle}>ASSET METADATA</Text>
                        <Text style={styles.headerSub}>{loanType}</Text>
                    </View>
                    <View style={styles.stepBadge}>
                        <Text style={styles.stepText}>STEP 2 OF 5</Text>
                    </View>
                </View>

                <View style={styles.whiteCard}>
                    <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                        style={{ flex: 1 }}
                    >
                        <ScrollView
                            showsVerticalScrollIndicator={false}
                            contentContainerStyle={styles.scrollContent}
                        >
                            <View style={styles.metaHeader}>
                                <View style={styles.metaIconBox}>
                                    <Image source={require('../assets/car.png')} style={styles.metaIcon} />
                                </View>
                                <View>
                                    <Text style={styles.metaMainTitle}>Asset Details</Text>
                                    <Text style={styles.metaSubTitle}>Enter vehicle information below</Text>
                                </View>
                            </View>

                            <View style={styles.formContainer}>
                                <View style={styles.rowFields}>
                                    <View style={{ flex: 1, marginRight: 10 }}>
                                        <InputGroup
                                            label="MAKE / BRAND"
                                            value={formData.makeBrand}
                                            onChangeText={(t) => handleInputChange('makeBrand', t)}
                                            placeholder="e.g. Tata"
                                            icon={require('../assets/card.png')}
                                        />
                                    </View>
                                    <View style={{ flex: 1, marginLeft: 10 }}>
                                        <InputGroup
                                            label="MODEL NODE"
                                            value={formData.modelNode}
                                            onChangeText={(t) => handleInputChange('modelNode', t)}
                                            placeholder="e.g. NEXON"
                                            icon={require('../assets/security.png')}
                                        />
                                    </View>
                                </View>

                                <View style={styles.rowFields}>
                                    <View style={{ flex: 1, marginRight: 10 }}>
                                        <InputGroup
                                            label="MFG YEAR"
                                            value={formData.mfgYear}
                                            onChangeText={(t) => handleInputChange('mfgYear', t)}
                                            placeholder="2021"
                                            keyboardType="numeric"
                                            maxLength={4}
                                            icon={require('../assets/calendar.png')}
                                        />
                                    </View>
                                    <View style={{ flex: 1, marginLeft: 10 }}>
                                        {/* FUEL DROPDOWN */}
                                        <Text style={styles.label}>FUEL PROTOCOL</Text>
                                        <TouchableOpacity
                                            activeOpacity={0.7}
                                            onPress={() => setShowFuelModal(true)}
                                            style={styles.dropdownTrigger}
                                        >
                                            <View style={styles.iconBg}>
                                                <Image source={require('../assets/thunder.png')} style={styles.inputIcon} />
                                            </View>
                                            <Text style={styles.dropdownValue}>{formData.fuelProtocol}</Text>
                                            <Image source={require('../assets/dropdown.png')} style={styles.dropArrow} />
                                        </TouchableOpacity>
                                    </View>
                                </View>

                                <InputGroup
                                    label="ASSET VALUE (₹)"
                                    value={formData.assetValue}
                                    onChangeText={(t) => handleInputChange('assetValue', t)}
                                    placeholder="0.00"
                                    keyboardType="decimal-pad"
                                    prefix="₹"
                                    icon={require('../assets/card.png')}
                                />

                                <Text style={styles.policyHeader}>SYSTEM POLICY NODE</Text>
                                <View style={styles.policyContainer}>
                                    <PolicyItem label="MAX LTV" value={policyNode.ltv} color="#10B981" />
                                    <PolicyItem label="MAX FUNDING" value={policyNode.maxFunding} color="#3B82F6" />
                                    <PolicyItem label="TENURE" value={policyNode.tenure} color="#F59E0B" />
                                </View>

                                <TouchableOpacity
                                    onPress={handleNext}
                                    style={styles.actionBtn}
                                >
                                    <Text style={styles.actionBtnText}>PROCEED TO RC UPLOAD</Text>
                                    <Image source={require('../assets/next.png')} style={styles.btnArrow} />
                                </TouchableOpacity>
                            </View>
                        </ScrollView>
                    </KeyboardAvoidingView>
                </View>

                {/* FUEL MODAL */}
                <Modal visible={showFuelModal} transparent animationType="fade">
                    <TouchableOpacity
                        style={styles.modalOverlay}
                        activeOpacity={1}
                        onPress={() => setShowFuelModal(false)}
                    >
                        <View style={styles.modalContent}>
                            <Text style={styles.modalTitle}>SELECT FUEL PROTOCOL</Text>
                            {fuelOptions.map(opt => (
                                <TouchableOpacity
                                    key={opt}
                                    style={styles.modalOption}
                                    onPress={() => {
                                        handleInputChange('fuelProtocol', opt);
                                        setShowFuelModal(false);
                                    }}
                                >
                                    <Text style={[styles.modalOptionText, formData.fuelProtocol === opt && { color: '#3B82F6' }]}>{opt}</Text>
                                    {formData.fuelProtocol === opt && <View style={styles.activeDot} />}
                                </TouchableOpacity>
                            ))}
                        </View>
                    </TouchableOpacity>
                </Modal>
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

const PolicyItem = ({ label, value, color }) => (
    <View style={styles.policyItem}>
        <Text style={styles.policyItemLabel}>{label}</Text>
        <Text style={[styles.policyItemValue, { color }]}>{value}</Text>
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
    scrollContent: { paddingBottom: 50 },
    metaHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 25, marginTop: 30 },
    metaIconBox: { width: 54, height: 54, borderRadius: 18, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9' },
    metaIcon: { width: 24, height: 24, tintColor: '#3B82F6' },
    metaMainTitle: { color: '#0F172A', fontSize: 20, fontFamily: 'Poppins-Bold', marginLeft: 15 },
    metaSubTitle: { color: '#94A3B8', fontSize: 12, fontFamily: 'Poppins-Medium', marginLeft: 15, marginTop: -2 },
    formContainer: { paddingHorizontal: 25, marginTop: 30 },
    inputGroup: { marginBottom: 20 },
    label: { color: '#64748B', fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1, marginBottom: 10, marginLeft: 5 },
    inputWrapper: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: '#F1F5F9' },
    dropdownTrigger: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#F8FAFC', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, borderColor: '#F1F5F9', marginBottom: 20 },
    dropdownValue: { flex: 1, color: '#0F172A', fontSize: 14, fontFamily: 'Poppins-SemiBold' },
    dropArrow: { width: 12, height: 12, tintColor: '#94A3B8', marginRight: 5 },
    iconBg: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#FFF', justifyContent: 'center', alignItems: 'center', marginRight: 12, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
    inputIcon: { width: 14, height: 14, tintColor: '#94A3B8' },
    prefix: { color: '#1E293B', fontSize: 14, fontFamily: 'Poppins-SemiBold', marginRight: 5 },
    input: { flex: 1, color: '#0F172A', fontSize: 14, fontFamily: 'Poppins-SemiBold', paddingVertical: 12 },
    rowFields: { flexDirection: 'row' },
    policyHeader: { color: '#94A3B8', fontSize: 10, fontFamily: 'Poppins-Bold', letterSpacing: 1, marginTop: 10, marginBottom: 15 },
    policyContainer: { flexDirection: 'row', gap: 10, marginBottom: 30 },
    policyItem: { flex: 1, backgroundColor: '#F8FAFC', borderRadius: 20, padding: 15, alignItems: 'center', borderWidth: 1, borderColor: '#F1F5F9' },
    policyItemLabel: { color: '#94A3B8', fontSize: 8, fontFamily: 'Poppins-Bold', marginBottom: 5 },
    policyItemValue: { fontSize: 16, fontFamily: 'Poppins-Bold' },
    actionBtn: {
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
    actionBtnText: { color: '#FFF', fontSize: 14, fontFamily: 'Poppins-Bold', letterSpacing: 1 },
    btnArrow: { width: 14, height: 14, tintColor: '#FFF', marginLeft: 10 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    modalContent: { width: '80%', backgroundColor: '#FFF', borderRadius: 30, padding: 25 },
    modalTitle: { color: '#94A3B8', fontSize: 11, fontFamily: 'Poppins-Bold', textAlign: 'center', marginBottom: 20, letterSpacing: 1 },
    modalOption: { paddingVertical: 15, borderBottomWidth: 1, borderBottomColor: '#F1F5F9', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    modalOptionText: { color: '#1E293B', fontSize: 15, fontFamily: 'Poppins-Bold' },
    activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#3B82F6' }
});
