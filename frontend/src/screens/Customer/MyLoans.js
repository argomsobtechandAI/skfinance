import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    StatusBar,
    ScrollView,
    Dimensions,
    ActivityIndicator,
    RefreshControl,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FONTS } from '../../constants/fonts';
import COLORS from '../../constants/colors';
import { getMyLoans } from '../../api/loan';

const { width } = Dimensions.get('window');

const LoanCard = ({ loan }) => {
    const [isOpen, setIsOpen] = useState(false);

    const getStatusColor = (status) => {
        switch (status) {
            case 'APPROVED': return '#10B981';
            case 'REJECTED': return '#EF4444';
            case 'DISBURSED': return '#8B5CF6';
            default: return '#3B82F6';
        }
    };

    const getStatusBg = (status) => {
        switch (status) {
            case 'APPROVED': return '#F0FDF4';
            case 'REJECTED': return '#FEF2F2';
            case 'DISBURSED': return '#F5F3FF';
            default: return '#EFF6FF';
        }
    };

    return (
        <View style={[styles.loanCard, isOpen && styles.loanCardOpen]}>
            {/* Header (Always Visible) */}
            <TouchableOpacity
                activeOpacity={0.7}
                style={styles.cardHeader}
                onPress={() => setIsOpen(!isOpen)}
            >
                <View style={styles.iconBox}>
                    <Image
                        source={require('../../assets/document.png')}
                        style={[styles.docIcon, { tintColor: getStatusColor(loan.status) }]}
                    />
                </View>
                <View style={{ flex: 1 }}>
                    <View style={styles.typeRow}>
                        <Text style={styles.loanType}>{loan.loan_type?.toUpperCase()} LOAN</Text>
                        <View style={[styles.statusBadge, { backgroundColor: getStatusBg(loan.status) }]}>
                            <Text style={[styles.statusText, { color: getStatusColor(loan.status) }]}>{loan.status}</Text>
                        </View>
                    </View>
                    <Text style={styles.protocolId}>TXN ID: #LN-{loan.id} • {new Date(loan.created_at).toLocaleDateString('en-IN')}</Text>
                </View>
                <Image
                    source={require('../../assets/back.png')}
                    style={[styles.chevron, { transform: [{ rotate: isOpen ? '90deg' : '180deg' }] }]}
                />
            </TouchableOpacity>

            {/* Collapsible Content */}
            {isOpen && (
                <View style={styles.expandedContent}>
                    <View style={styles.cardDivider} />

                    {/* Matrix Row */}
                    <View style={styles.matrixRow}>
                        <View style={styles.matrixItem}>
                            <Text style={styles.matrixLabel}>PRINCIPAL</Text>
                            <Text style={styles.matrixValue}>₹{Number(loan.loan_amount).toLocaleString()}</Text>
                        </View>
                        <View style={styles.matrixItem}>
                            <Text style={styles.matrixLabel}>TENURE</Text>
                            <Text style={styles.matrixValue}>{loan.tenure}Y</Text>
                        </View>
                        <View style={styles.matrixItem}>
                            <Text style={styles.matrixLabel}>YIELD</Text>
                            <Text style={styles.matrixValue}>₹{Number(loan.monthly_income).toLocaleString()}</Text>
                        </View>
                    </View>

                    {/* Secondary Payload */}
                    <View style={styles.payloadBox}>
                        <View style={styles.payloadRow}>
                            <Text style={styles.pLabel}>EMPLOYMENT NODE:</Text>
                            <Text style={styles.pVal}>{loan.employment_status?.toUpperCase() || 'N/A'}</Text>
                        </View>
                        <View style={styles.payloadRow}>
                            <Text style={styles.pLabel}>CITY ENDPOINT:</Text>
                            <Text style={styles.pVal}>{loan.city?.toUpperCase() || loan.current_city?.toUpperCase() || 'GLOBAL'}</Text>
                        </View>
                    </View>

                    {/* Secure Docs Ledger */}
                    <Text style={styles.ledgerHeader}>SECURE KYC LEDGER</Text>
                    <View style={styles.docsGrid}>
                        {['pan_image', 'aadhaar_front_image', 'aadhaar_back_image', 'bank_statement'].map((key) => (
                            loan[key] && (
                                <View key={key} style={styles.docItem}>
                                    <View style={styles.docCircle}>
                                        <Image source={require('../../assets/security.png')} style={styles.docCheck} />
                                    </View>
                                    <Text style={styles.docTag}>{key.replace('_image', '').replace('_', ' ').toUpperCase()}</Text>
                                </View>
                            )
                        ))}
                    </View>
                </View>
            )}
        </View>
    );
};

export default function MyLoans({ navigation }) {
    const [loans, setLoans] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        fetchLoans();
    }, []);

    const fetchLoans = async () => {
        try {
            setLoading(true);
            const res = await getMyLoans();
            setLoans(res.loans || []);
        } catch (e) {
            console.log('Fetch loans error', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchLoans();
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

            {/* HEADER */}
            <View style={styles.topSection}>
                <SafeAreaView edges={['top']}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                            <Image source={require('../../assets/back.png')} style={styles.backIcon} />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>MY PROTOCOLS</Text>
                        <View style={{ width: 40 }} />
                    </View>
                </SafeAreaView>
            </View>

            <View style={styles.whiteCard}>
                <View style={styles.cardHandle} />

                <ScrollView
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.subHeader}>
                        <Text style={styles.sectionLabel}>SYSTEM LEDGER</Text>
                        <View style={styles.countPill}>
                            <Text style={styles.countText}>{loans.length} AUDITS</Text>
                        </View>
                    </View>

                    {loading && !refreshing ? (
                        <View style={styles.loadingBox}>
                            <ActivityIndicator color="#3B82F6" size="large" />
                            <Text style={styles.loadingText}>SYNCING WITH CORE...</Text>
                        </View>
                    ) : loans.length > 0 ? (
                        loans.map((loan) => (
                            <LoanCard key={loan.id} loan={loan} />
                        ))
                    ) : (
                        <View style={styles.emptyBox}>
                            <Image source={require('../../assets/clipboard.png')} style={styles.emptyIcon} />
                            <Text style={styles.emptyTitle}>ZERO PAYLOADS FOUND</Text>
                            <Text style={styles.emptySub}>No active loan nodes detected in your session record.</Text>
                        </View>
                    )}

                    <View style={{ height: 40 }} />
                </ScrollView>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#070B1E' },
    topSection: { backgroundColor: '#070B1E', paddingBottom: 20 },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginTop: 10,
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
    headerTitle: { color: '#FFFFFF', fontSize: 18, fontFamily: FONTS.bold, letterSpacing: 0.5 },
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
        marginBottom: 25,
    },
    scrollContent: { paddingHorizontal: 20 },
    subHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20, paddingHorizontal: 5 },
    sectionLabel: { color: '#64748B', fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 1.5 },
    countPill: { backgroundColor: '#F1F5F9', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
    countText: { color: '#475569', fontSize: 9, fontFamily: FONTS.bold },
    loadingBox: { height: 300, justifyContent: 'center', alignItems: 'center' },
    loadingText: { marginTop: 15, color: '#94A3B8', fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 1 },
    loanCard: {
        backgroundColor: '#FFFFFF',
        borderRadius: 35,
        padding: 24,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        elevation: 8,
        shadowColor: '#64748B',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.08,
        shadowRadius: 20,
    },
    loanCardOpen: {
        borderColor: '#E2E8F0',
        backgroundColor: '#FCFDFF',
        shadowOpacity: 0.12,
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 15 },
    iconBox: { width: 54, height: 54, borderRadius: 20, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center' },
    docIcon: { width: 24, height: 24 },
    typeRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flex: 1 },
    loanType: { color: '#0F172A', fontSize: 16, fontFamily: FONTS.bold },
    protocolId: { color: '#94A3B8', fontSize: 10, fontFamily: FONTS.bold, marginTop: 4, letterSpacing: 0.3 },
    statusBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 },
    statusText: { fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 0.5 },
    chevron: { width: 14, height: 14, tintColor: '#CBD5E1' },
    cardDivider: { height: 1.5, backgroundColor: '#F1F5F9', marginVertical: 20 },
    expandedContent: { marginTop: 5 },
    matrixRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: '#F8FAFC', padding: 18, borderRadius: 25, borderWeight: 1, borderColor: '#F1F5F9' },
    matrixItem: { alignItems: 'center', flex: 1 },
    matrixLabel: { color: '#94A3B8', fontSize: 8, fontFamily: FONTS.bold, letterSpacing: 1, marginBottom: 4 },
    matrixValue: { color: '#1E293B', fontSize: 13, fontFamily: FONTS.bold },
    payloadBox: { marginTop: 20, paddingHorizontal: 5 },
    payloadRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
    pLabel: { color: '#64748B', fontSize: 9, fontFamily: FONTS.bold, letterSpacing: 0.5 },
    pVal: { color: '#1E293B', fontSize: 10, fontFamily: FONTS.bold },
    ledgerHeader: { color: '#0F172A', fontSize: 10, fontFamily: FONTS.bold, letterSpacing: 2, marginTop: 25, marginBottom: 15, paddingHorizontal: 5 },
    docsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    docItem: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#F1F5F9', padding: 12, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 10, minWidth: '45%' },
    docCircle: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#F0FDF4', justifyContent: 'center', alignItems: 'center' },
    docCheck: { width: 12, height: 12, tintColor: '#22C55E' },
    docTag: { color: '#475569', fontSize: 9, fontFamily: FONTS.bold },
    emptyBox: { height: 400, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 40 },
    emptyIcon: { width: 60, height: 60, tintColor: '#E2E8F0', marginBottom: 20 },
    emptyTitle: { color: '#64748B', fontSize: 14, fontFamily: FONTS.bold, letterSpacing: 1 },
    emptySub: { color: '#94A3B8', fontSize: 12, textAlign: 'center', marginTop: 8, lineHeight: 18, fontFamily: FONTS.medium },
});
