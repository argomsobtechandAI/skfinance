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
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../constants/colors';
import { submitEliteApplication } from '../api/loan';

import EliteModal from '../components/EliteModal';

export default function Elite3Screen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [offerData, setOfferData] = useState({
    score: '784',
    interest_rate: '8.95',
    loan_limit: '25,00,000',
    tenure: '84',
    saved_amount: '18,200',
  });

  const handleApply = async () => {
    try {
      setLoading(true);
      const payload = {
        score: offerData.score,
        interest_rate: offerData.interest_rate,
        loan_limit: offerData.loan_limit,
      };

      await submitEliteApplication(payload);
      setShowSuccess(true);
    } catch (error) {
      Alert.alert(
        'Protocol Error',
        'Verification bridge failed. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  const confirmSuccess = () => {
    setShowSuccess(false);
    navigation.navigate('Tabs', { screen: 'Loan' });
  };

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

      <SafeAreaView style={styles.container}>
        {/* HEADER */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Image
              source={require('../assets/back.png')}
              style={styles.backIcon}
            />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Shreeji Prime Offer</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          bounces={false}
        >
          {/* TOP SECTION (DARK) */}
          <View style={styles.topSection}>
            <View style={styles.vipBadge}>
              <Text style={styles.vipIconText}>🎗</Text>
              <Text style={styles.vipText}>VIP ELIGIBILITY UNLOCKED</Text>
            </View>

            <Text style={styles.mainTitle}>
              Elite Car Finance{'\n'}Just for You
            </Text>

            <Text style={styles.subtitle}>
              Based on your {offerData.score} credit score, you've unlocked{'\n'}our lowest interest bracket.
            </Text>
          </View>

          {/* CONTENT CARD (WHITE) */}
          <View style={styles.contentCard}>
            <View style={styles.metricRow}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>NEW INTEREST RATE</Text>
                <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                  <Text style={styles.metricValue}>{offerData.interest_rate}%</Text>
                  <Text style={styles.metricUnit}> p.a.</Text>
                </View>
                <View style={styles.savedBadge}>
                  <Text style={styles.savedIcon}>⚡</Text>
                  <Text style={styles.savedText}>SAVED ₹ {offerData.saved_amount}</Text>
                </View>
              </View>

              <View style={[styles.metricItem, { alignItems: 'flex-end' }]}>
                <Text style={styles.metricLabel}>MAX TENURE</Text>
                <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                  <Text style={styles.metricValue}>{offerData.tenure}</Text>
                  <Text style={styles.metricUnit}> Mo.</Text>
                </View>
              </View>
            </View>

            <View style={styles.divider} />

            <View style={styles.limitSection}>
              <Text style={styles.metricLabel}>MAX SANCTION LIMIT</Text>
              <View style={styles.limitValueBox}>
                <View style={styles.rupeeCircle}>
                  <Text style={styles.rupeeIcon}>₹</Text>
                </View>
                <Text style={styles.limitValue}>₹ {offerData.loan_limit}</Text>
              </View>
            </View>

            <View style={styles.privilegeSection}>
              <Text style={styles.metricLabel}>EXCLUSIVE PRIVILEGES</Text>

              <View style={styles.privilegeItem}>
                <View style={styles.checkCircle}>
                  <Text style={styles.checkIcon}>✓</Text>
                </View>
                <Text style={styles.privilegeText}>Zero Processing Fee (Special Waiver)</Text>
              </View>

              <View style={styles.privilegeItem}>
                <View style={styles.checkCircle}>
                  <Text style={styles.checkIcon}>✓</Text>
                </View>
                <Text style={styles.privilegeText}>Instant Approval - No Manual Vetting</Text>
              </View>

              <View style={styles.privilegeItem}>
                <View style={styles.checkCircle}>
                  <Text style={styles.checkIcon}>✓</Text>
                </View>
                <Text style={styles.privilegeText}>Free RSA for 1st Year (Roadside Assist)</Text>
              </View>

              <View style={styles.privilegeItem}>
                <View style={styles.checkCircle}>
                  <Text style={styles.checkIcon}>✓</Text>
                </View>
                <Text style={styles.privilegeText}>Priority Relationship Manager Assigned</Text>
              </View>
            </View>
          </View>
        </ScrollView>

        <EliteModal
          visible={showSuccess}
          title="TRANSMISSION SUCCESS"
          message="Your Elite Protocol has been verified and applied. A Relationship Manager will contact you shortly."
          type="success"
          onConfirm={confirmSuccess}
          onClose={() => setShowSuccess(false)}
        />

        {/* STICKY FOOTER */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.ctaButton, loading && { opacity: 0.7 }]}
            onPress={handleApply}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#0F172A" />
            ) : (
              <>
                <Text style={styles.ctaText}>APPLY WITH ELITE OFFER</Text>
                <Text style={styles.ctaArrow}>›</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B1E',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },
  backIcon: {
    width: 20,
    height: 20,
    tintColor: COLORS.white,
  },
  headerTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
  },
  scrollContent: {
    flexGrow: 1,
  },
  topSection: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
    alignItems: 'center',
  },
  vipBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1B16',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#F5C77A33',
    marginBottom: 24,
  },
  vipIconText: {
    color: '#F5C77A',
    fontSize: 14,
    marginRight: 8,
  },
  vipText: {
    color: '#F5C77A',
    fontSize: 11,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 1,
  },
  mainTitle: {
    color: COLORS.white,
    fontSize: 28,
    fontFamily: 'Poppins-Bold',
    textAlign: 'center',
    lineHeight: 36,
    marginBottom: 16,
  },
  subtitle: {
    color: COLORS.gray,
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: 'Poppins-Regular',
    opacity: 0.8,
  },
  contentCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingTop: 40,
    paddingHorizontal: 30,
    paddingBottom: 120,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 40,
  },
  metricItem: {
    flex: 1,
  },
  metricLabel: {
    color: COLORS.gray,
    fontSize: 11,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 1,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  metricValue: {
    color: '#312E81',
    fontSize: 32,
    fontFamily: 'Poppins-Bold',
  },
  metricUnit: {
    color: COLORS.gray,
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
  },
  savedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  savedIcon: {
    color: '#10B981',
    fontSize: 12,
    marginRight: 4,
  },
  savedText: {
    color: '#10B981',
    fontSize: 11,
    fontFamily: 'Poppins-Bold',
  },
  divider: {
    height: 1,
    backgroundColor: '#F1F5F9',
    marginBottom: 40,
  },
  limitSection: {
    marginBottom: 40,
  },
  limitValueBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    padding: 18,
    borderRadius: 24,
    marginTop: 5,
  },
  rupeeCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  rupeeIcon: {
    color: '#312E81',
    fontSize: 20,
    fontFamily: 'Poppins-Bold',
  },
  limitValue: {
    color: '#312E81',
    fontSize: 24,
    fontFamily: 'Poppins-Bold',
  },
  privilegeSection: {
    marginBottom: 20,
  },
  privilegeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  checkCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
    borderWidth: 1,
    borderColor: '#10B98133',
  },
  checkIcon: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '900',
  },
  privilegeText: {
    color: '#334155',
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    flex: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'transparent',
    padding: 20,
    paddingBottom: 30,
  },
  ctaButton: {
    backgroundColor: COLORS.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  ctaText: {
    color: '#0F172A',
    fontSize: 14,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 1,
  },
  ctaArrow: {
    color: '#0F172A',
    fontSize: 20,
    marginLeft: 10,
    fontFamily: 'Poppins-Bold',
  },
});