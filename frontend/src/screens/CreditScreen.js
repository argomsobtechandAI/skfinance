import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../constants/colors';

export default function CreditScreen({ navigation }) {
  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F7FA" />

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
          <Text style={styles.headerTitle}>Credit Insights</Text>
          <View style={styles.placeholder} />
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <View style={styles.row}>
            <View style={[styles.card, styles.halfCard]}>
              <Text style={styles.cardLabel}>TOTAL ACCOUNTS</Text>
              <Text style={styles.cardValue}>8</Text>
              <Text style={styles.cardSubtext}>Active & closed loans</Text>
            </View>

            <View style={[styles.card, styles.halfCard]}>
              <Text style={styles.cardLabel}>ACTIVE LOANS</Text>
              <Text style={styles.cardValue}>2</Text>
              <Text style={styles.cardSubtext}>Current financial obligations</Text>
            </View>
          </View>

          {/* MIDDLE ROW - MISSED PAYMENTS & CREDIT UTILIZATION */}
          <View style={styles.row}>
            <View style={[styles.card, styles.halfCard]}>
              <View style={[styles.iconBox, styles.greenIconBox]}>
                <View style={styles.exclamationIcon}>
                  <Text style={styles.exclamationText}>!</Text>
                </View>
              </View>
              <Text style={styles.cardLabel}>MISSED PAYMENTS</Text>
              <Text style={styles.cardValue}>0</Text>
              <Text style={styles.cardSubtext}>Excellent track record</Text>
            </View>

            <View style={[styles.card, styles.halfCard]}>
              <View style={[styles.iconBox, styles.orangeIconBox]}>
                <View style={styles.cardIconWrapper}>
                  <View style={styles.cardIcon} />
                </View>
              </View>
              <Text style={styles.cardLabel}>CREDIT UTILIZATION</Text>
              <Text style={styles.cardValue}>14%</Text>
              <Text style={styles.cardSubtext}>Credit limit usage</Text>
            </View>
          </View>

          {/* BOTTOM ROW - ENQUIRY COUNT & VINTAGE */}
          <View style={styles.row}>
            <View style={[styles.card, styles.halfCard]}>
              <View style={[styles.iconBox, styles.purpleIconBox]}>
                <View style={styles.searchIcon} />
              </View>
              <Text style={styles.cardLabel}>ENQUIRY COUNT</Text>
              <Text style={styles.cardValue}>3</Text>
              <Text style={styles.cardSubtext}>Bureu checks in 6 months</Text>
            </View>

            <View style={[styles.card, styles.halfCard]}>
              <View style={[styles.iconBox, styles.cyanIconBox]}>
                <View style={styles.refreshIcon}>
                  <View style={styles.refreshArrow1} />
                  <View style={styles.refreshArrow2} />
                </View>
              </View>
              <Text style={styles.cardLabel}>VINTAGE</Text>
              <Text style={styles.cardValue}>4.5Y</Text>
              <Text style={styles.cardSubtext}>Total credit history age</Text>
            </View>
          </View>

          {/* RECENT ACTIVITY SECTION */}
          <Text style={styles.sectionLabel}>RECENT ACTIVITY</Text>

          <View style={styles.activityCard}>
            <View style={styles.activityRow}>
              <View>
                <Text style={styles.activityTitle}>HDFC Bank Credit Card</Text>
                <Text style={styles.activitySubtitle}>Active Since 2021</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>CREDIT CARD</Text>
              </View>
            </View>
          </View>

          {/* CLAIM OFFER BUTTON */}
          <TouchableOpacity 
            style={styles.claimButton}
            onPress={() => navigation.navigate('SpecialOffer')}
          >
            <Text style={styles.claimButtonText}>CLAIM MY SPECIAL OFFER</Text>
            <View style={styles.arrowRight} />
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },

  /* HEADER */
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#F5F7FA',
  },

  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
  },

  backIcon: {
    width: 24,
    height: 24,
    tintColor: '#1E3A8A',
  },

  headerTitle: {
    color: '#1E3A8A',
    fontSize: 22,
    fontFamily: 'Poppins-SemiBold',
  },

  placeholder: {
    width: 40,
  },

  /* SCROLL CONTENT */
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },

  /* ROWS */
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },

  /* CARDS */
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  halfCard: {
    width: '48%',
  },
  cardLabel: {
    color: '#9CA3AF',
    fontSize: 11,
    fontFamily: 'Poppins-SemiBold',
    letterSpacing: 0.5,
    marginBottom: 8,
  },

  cardValue: {
    color: '#1E3A8A',
    fontSize: 32,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 4,
  },

  cardSubtext: {
    color: '#9CA3AF',
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
    lineHeight: 18,
  },

  /* ICON BOXES */
  iconBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },

  greenIconBox: {
    backgroundColor: '#D1FAE5',
  },

  orangeIconBox: {
    backgroundColor: '#FED7AA',
  },

  purpleIconBox: {
    backgroundColor: '#E9D5FF',
  },

  cyanIconBox: {
    backgroundColor: '#CFFAFE',
  },

  /* EXCLAMATION ICON */
  exclamationIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
  },

  exclamationText: {
    color: '#10B981',
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },

  /* CARD ICON */
  cardIconWrapper: {
    width: 24,
    height: 18,
  },

  cardIcon: {
    width: 24,
    height: 16,
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#F97316',
    backgroundColor: 'transparent',
  },

  /* SEARCH ICON */
  searchIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2.5,
    borderColor: '#A855F7',
    position: 'relative',
  },

  /* REFRESH ICON */
  refreshIcon: {
    width: 24,
    height: 24,
    position: 'relative',
  },

  refreshArrow1: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: '#06B6D4',
    borderRightColor: 'transparent',
    borderBottomColor: 'transparent',
    transform: [{ rotate: '-45deg' }],
    position: 'absolute',
    top: 2,
    left: 2,
  },

  refreshArrow2: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2.5,
    borderColor: '#06B6D4',
    borderLeftColor: 'transparent',
    borderTopColor: 'transparent',
    transform: [{ rotate: '-45deg' }],
    position: 'absolute',
    top: 2,
    left: 2,
  },

  /* SECTION LABEL */
  sectionLabel: {
    color: '#9CA3AF',
    fontSize: 11,
    fontFamily: 'Poppins-SemiBold',
    letterSpacing: 1,
    marginTop: 16,
    marginBottom: 12,
  },

  /* ACTIVITY CARD */
  activityCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },

  activityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  activityTitle: {
    color: '#1F2937',
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 4,
  },

  activitySubtitle: {
    color: '#9CA3AF',
    fontSize: 13,
    fontFamily: 'Poppins-Regular',
  },

  badge: {
    backgroundColor: '#DBEAFE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },

  badgeText: {
    color: '#2563EB',
    fontSize: 10,
    fontFamily: 'Poppins-SemiBold',
    letterSpacing: 0.5,
  },

  /* CLAIM BUTTON */
  claimButton: {
    backgroundColor: '#2563EB',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: 16,
    gap: 8,
  },

  claimButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    letterSpacing: 1,
  },

  arrowRight: {
    width: 6,
    height: 6,
    borderTopWidth: 2,
    borderRightWidth: 2,
    borderColor: '#FFFFFF',
    transform: [{ rotate: '45deg' }],
  },
});