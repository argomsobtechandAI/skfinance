import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../constants/colors';



export default function EliteScreen({ navigation }) {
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
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          bounces={false}
        >
          {/* TOP SECTION (DARK) */}
          <View style={styles.topSection}>
            <View style={styles.iconContainer}>
              <View style={styles.iconCircle}>
                <Image
                  source={require('../assets/rise.png')}
                  style={styles.trendingImage}
                />
              </View>
              <View style={styles.vipBadge}>
                <Text style={styles.vipStar}>★</Text>
              </View>
            </View>

            <Text style={styles.mainTitle}>
              QUANTIFY YOUR{'\n'}FINANCIAL VALUE
            </Text>

            <Text style={styles.subtitle}>
              Unlock exclusive interest tiers and premium{'\n'}
              borrowing privileges with your bureau profile.
            </Text>
          </View>

          {/* CONTENT CARD (WHITE) */}
          <View style={styles.contentCard}>
            <Text style={styles.sectionLabel}>PRIVILEGE ACCESS</Text>

            <View style={styles.benefitRow}>
              <View style={[styles.benefitIconBox, { backgroundColor: '#EEF2FF' }]}>
                <Text style={styles.benefitIconText}>%</Text>
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>Elite Interest Rates</Text>
                <Text style={styles.benefitDesc}>
                  Scores above 750 unlock prime tiers starting at 8.9% p.a.
                </Text>
              </View>
            </View>

            <View style={styles.benefitRow}>
              <View style={[styles.benefitIconBox, { backgroundColor: '#F0FDF4' }]}>
                <Text style={styles.benefitIconText}>⚡</Text>
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>Instant Sanctions</Text>
                <Text style={styles.benefitDesc}>
                  Pre-approved limits without manual document vetting.
                </Text>
              </View>
            </View>

            <View style={styles.benefitRow}>
              <View style={[styles.benefitIconBox, { backgroundColor: '#FEF2F2' }]}>
                <Text style={styles.benefitIconText}>🛡</Text>
              </View>
              <View style={styles.benefitContent}>
                <Text style={styles.benefitTitle}>Identity Perimeter</Text>
                <Text style={styles.benefitDesc}>
                  24/7 monitoring of your credit utilization and payment logs.
                </Text>
              </View>
            </View>

            <View style={{ height: 100 }} />
          </View>
        </ScrollView>

        {/* STICKY FOOTER */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('Elite1Screen')}
          >
            <Text style={styles.primaryButtonText}>
              IDENTIFY MY BUREAU SCORE
            </Text>
            <Text style={styles.arrowIcon}>›</Text>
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
  scrollContent: {
    flexGrow: 1,
  },
  topSection: {
    alignItems: 'center',
    paddingHorizontal: 30,
    paddingBottom: 40,
  },
  iconContainer: {
    marginBottom: 30,
    position: 'relative',
  },
  iconCircle: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primary + '44',
  },
  trendingImage: {
    width: 60,
    height: 60,
    tintColor: COLORS.primary,
  },
  vipBadge: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.success,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#070B1E',
  },
  vipStar: {
    color: COLORS.white,
    fontSize: 18,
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
    fontFamily: 'Poppins-Medium',
    opacity: 0.8,
  },
  contentCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    paddingTop: 40,
    paddingHorizontal: 30,
  },
  sectionLabel: {
    color: COLORS.gray,
    fontSize: 11,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 2,
    marginBottom: 25,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 30,
  },
  benefitIconBox: {
    width: 54,
    height: 54,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  benefitIconText: {
    fontSize: 22,
    color: COLORS.primary,
    fontFamily: 'Poppins-Bold',
  },
  benefitContent: {
    flex: 1,
  },
  benefitTitle: {
    color: COLORS.darkText,
    fontSize: 16,
    fontFamily: 'Poppins-Bold',
  },
  benefitDesc: {
    color: COLORS.gray,
    fontSize: 12,
    lineHeight: 18,
    fontFamily: 'Poppins-Medium',
    marginTop: 2,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 30,
  },
  primaryButton: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 20,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  primaryButtonText: {
    color: COLORS.white,
    fontSize: 13,
    fontFamily: 'Poppins-Bold',
    letterSpacing: 1,
  },
  arrowIcon: {
    color: COLORS.white,
    fontSize: 20,
    marginLeft: 10,
    fontFamily: 'Poppins-Bold',
  },
});
