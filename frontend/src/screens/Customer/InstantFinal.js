import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  StatusBar,
  Dimensions,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import COLORS from '../../constants/colors';
import { FONTS } from '../../constants/fonts';

const { width, height } = Dimensions.get('window');

export default function InstantFinal({ navigation }) {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

      {/* DARK TOP SECTION */}
      <View style={styles.topSection}>
        <SafeAreaView edges={['top']}>
          <View style={styles.systemStatusBar}>
            <View style={styles.systemStatusLeft}>
              <View style={styles.shieldPulseWrap}>
                <Image source={require('../../assets/security.png')} style={styles.systemIcon} />
              </View>
              <Text style={styles.systemBrandText}>SHREEJI FINANCE • SYSTEM REPORT</Text>
            </View>
            <Text style={styles.identityCode}>STATUS: LOGGED</Text>
          </View>

          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
              <Image source={require('../../assets/back.png')} style={styles.backIcon} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>APPLICATION STATUS</Text>
            <View style={{ width: 40 }} />
          </View>
        </SafeAreaView>
      </View>

      {/* WHITE CARD CONTENT */}
      <View style={styles.whiteCard}>
        <View style={styles.cardHandle} />

        <View style={styles.content}>
          {/* ICON AREA */}
          <View style={styles.iconContainer}>
            <View style={styles.iconCircle}>
              <Image
                source={require("../../assets/clock.png")}
                style={styles.clockImage}
              />
            </View>
            <View style={styles.notificationDot} />
            {/* Pulsing effect placeholder / decoration */}
            <View style={styles.decorationCircle} />
          </View>

          {/* STATUS BADGE */}
          <View style={styles.statusBadge}>
            <View style={styles.pulse} />
            <Text style={styles.statusText}>UNDER VERIFICATION</Text>
          </View>

          {/* TITLES */}
          <Text style={styles.title}>REVIEW IN{'\n'}PROGRESS</Text>

          <View style={styles.infoBox}>
            <Text style={styles.subtitle}>
              Validating your documents and credit profile nodes. Expected completion in <Text style={{ color: '#3B82F6', fontFamily: FONTS.bold }}>30 MINS</Text>.
            </Text>
          </View>

          {/* LOG DATA */}
          <View style={styles.logContainer}>
            <View style={styles.logItem}>
              <Text style={styles.logDots}>••••</Text>
              <Text style={styles.logText}>IDENTITY SYNCED</Text>
            </View>
            <View style={styles.logItem}>
              <Text style={styles.logDots}>••••</Text>
              <Text style={styles.logText}>BUREAU PINGED</Text>
            </View>
          </View>
        </View>

        {/* FOOTER */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.ctaBtn}
            onPress={() => navigation.navigate('Tabs', {
              screen: 'Home',
              params: { success: true }
            })}
            activeOpacity={0.8}
          >
            <Text style={styles.ctaText}>DONE</Text>
            <View style={styles.arrowCircle}>
              <Text style={styles.btnArrow}>→</Text>
            </View>
          </TouchableOpacity>
        </View>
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
  shieldPulseWrap: { padding: 2 },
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
    marginBottom: 40,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 25,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: '#0F172A',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 8,
    borderColor: '#F8FAFC',
    elevation: 20,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
  },
  clockImage: {
    width: 60,
    height: 60,
    tintColor: '#3B82F6',
  },
  notificationDot: {
    position: 'absolute',
    top: 15,
    right: 15,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#3B82F6',
    borderWidth: 4,
    borderColor: '#FFFFFF',
    zIndex: 10,
  },
  decorationCircle: {
    position: 'absolute',
    width: 180,
    height: 180,
    borderRadius: 90,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    zIndex: -1,
  },
  statusBadge: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 15,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 25,
  },
  pulse: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3B82F6',
  },
  statusText: {
    color: '#312E81',
    fontSize: 10,
    fontFamily: FONTS.bold,
    letterSpacing: 1.5,
  },
  title: {
    color: '#0F172A',
    fontSize: 32,
    fontFamily: FONTS.bold,
    textAlign: 'center',
    lineHeight: 40,
    marginBottom: 15,
  },
  infoBox: {
    paddingHorizontal: 20,
    marginBottom: 30,
  },
  subtitle: {
    color: '#64748B',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 22,
    fontFamily: FONTS.medium,
  },
  logContainer: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 10,
  },
  logItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logDots: {
    color: '#3B82F6',
    fontSize: 12,
    opacity: 0.5,
  },
  logText: {
    color: '#94A3B8',
    fontSize: 9,
    fontFamily: FONTS.bold,
    letterSpacing: 1,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: Platform.OS === 'ios' ? 40 : 30,
    marginTop: 'auto',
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
    fontSize: 16,
    fontFamily: FONTS.bold,
    letterSpacing: 2,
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