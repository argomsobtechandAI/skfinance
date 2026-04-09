import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  Image,
  Animated,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import COLORS from '../constants/colors';
import { FONTS } from '../constants/fonts';

const { width } = Dimensions.get('window');

const Splash = () => {
  const navigation = useNavigation();
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Progress animation
    Animated.timing(progress, {
      toValue: 1,
      duration: 2500,
      useNativeDriver: false,
    }).start(() => {
      navigation.replace('Login');
    });
  }, []);

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '70%'], // Ends at 70% as per reference image design
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#070B1E" />

      {/* CORE LOGO UNIT */}
      <View style={styles.centerContent}>
        <View style={styles.shieldContainer}>
          <View style={styles.shieldInner}>
            <Image
              source={require('../assets/security.png')}
              style={styles.logo}
            />
          </View>
        </View>

        <View style={styles.textContainer}>
          <Text style={styles.title}>
            Shreeja Finance<Text style={{ color: COLORS.primary }}>.</Text>
          </Text>
          <Text style={styles.subtitle}>SECURE FINANCE NODE</Text>
        </View>
      </View>

      {/* LOADING INDICATOR UNIT */}
      <View style={styles.footer}>
        <View style={styles.loadingRow}>
          <View style={styles.spinnerIcon} />
          <Text style={styles.footerText}>INITIALIZING SECURE SESSION</Text>
        </View>

        {/* PROGRESS BAR */}
        <View style={styles.progressBarContainer}>
          <Animated.View style={[styles.progressBarEffect, { width: progressWidth }]} />
        </View>
      </View>
    </View>
  );
};

export default Splash;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070B1E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  centerContent: {
    alignItems: 'center',
    marginBottom: 100,
  },
  shieldContainer: {
    width: 120,
    height: 120,
    borderRadius: 35,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 30,
  },
  shieldInner: {
    width: 80,
    height: 80,
    borderRadius: 25,
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    width: 45,
    height: 45,
    tintColor: COLORS.primary,
    resizeMode: 'contain',
  },
  textContainer: {
    alignItems: 'center',
  },
  title: {
    color: '#FFFFFF',
    fontSize: 40,
    fontFamily: FONTS.bold,
    letterSpacing: -1,
  },
  subtitle: {
    color: '#94A3B8',
    fontSize: 13,
    letterSpacing: 4,
    marginTop: 10,
    fontFamily: FONTS.semiBold,
    textTransform: 'uppercase',
  },
  footer: {
    position: 'absolute',
    bottom: 80,
    width: '100%',
    paddingHorizontal: 60,
    alignItems: 'center',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    opacity: 0.8,
  },
  spinnerIcon: {
    width: 14,
    height: 14,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#3B82F6',
    borderBottomColor: 'transparent',
    marginRight: 10,
  },
  footerText: {
    color: '#94A3B8',
    fontSize: 10,
    fontFamily: FONTS.semiBold,
    letterSpacing: 2,
  },
  progressBarContainer: {
    width: '100%',
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressBarEffect: {
    height: '100%',
    backgroundColor: '#3B82F6',
    borderRadius: 10,
  },
});
