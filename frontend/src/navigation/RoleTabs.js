import React, { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { View, Text, Image, ActivityIndicator } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { FONTS } from '../constants/fonts';

import HomeScreen from '../screens/Tabs/HomeScreen';
import LoanScreen from '../screens/Tabs/LoanScreen';
import LeadsScreen from '../screens/Tabs/LeadsScreen';
import WalletScreen from '../screens/Tabs/WalletScreen';
import TaskScreen from '../screens/Tabs/TaskScreen';
import ProfileScreen from '../screens/Tabs/ProfileScreen';
import COLORS from '../constants/colors';
import { useAuth } from '../constants/AuthContext';
const Tab = createBottomTabNavigator();

/* ---------- TAB ICON COMPONENT ---------- */
const TabIcon = ({ focused, label, icon }) => {
  // const activeColor = '#3B82F6';
  const inactiveColor = '#6B7280';
  const activeColor = COLORS.white;

  const { userRole } = useAuth();

  if (!userRole) {
    // This shouldn't happen, but as a fallback
    return null;
  }
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Image
        source={icon}
        style={{
          width: 22,
          height: 22,
          tintColor: focused ? activeColor : inactiveColor,
          marginTop: 20
        }}
      />

      <Text
        style={{
          fontSize: 8,
          marginTop: 4,
          color: focused ? '#fff' : '#6B7280',
          fontFamily: "Poppins-Regular",
        }}
      >
        {label}
      </Text>

      {/* ACTIVE DOT */}
      {focused && (
        <View
          style={{
            marginTop: 4,
            width: 6,
            height: 6,
            borderRadius: 3,
            backgroundColor: activeColor,
          }}
        />
      )}
    </View>
  );
};

/* ---------- MAIN TABS ---------- */
export default function RoleTabs({ route }) {
  // const { role } = route.params; // CUSTOMER | PARTNER | EMPLOYEE
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const resolveRole = async () => {
      try {
        // 1️⃣ Try route params
        if (route?.params?.role) {
          setRole(route.params.role);
          await AsyncStorage.setItem('user_role', route.params.role);
          setLoading(false);
          return;
        }

        // 2️⃣ Fallback to storage
        const savedRole = await AsyncStorage.getItem('user_role');
        if (savedRole) {
          setRole(savedRole);
        } else {
          // If no role found anywhere, we might need to redirect to Login
          console.log('No role found in storage or params');
        }
      } catch (error) {
        console.error('Error in resolveRole:', error);
      } finally {
        setLoading(false);
      }
    };

    resolveRole();
  }, [route?.params?.role]);

  const { logout } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, backgroundColor: '#070B1E', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator color={COLORS.primary} size="large" />
      </View>
    );
  }

  if (!role) {
    // If we're here, loading is done but no role was found.
    // Instead of returning null (blank screen), logout to reset state.
    logout();
    return null;
  }
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false, // Hide default labels
        tabBarHideOnKeyboard: true,
        tabBarStyle: {
          backgroundColor: '#0B1526',
          borderTopWidth: 0,
          height: 80,
          paddingTop: 10,
        },
      }}
    >
      {/* HOME (COMMON) */}
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        initialParams={{ role }}
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="HOME"
              icon={require('../assets/tab/home.png')}
            />
          ),
        }}
      />


      {/* CUSTOMER */}
      {role === 'CUSTOMER' && (
        <Tab.Screen
          name="Loan"
          component={LoanScreen}
          initialParams={{ role }}

          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon
                focused={focused}
                label="LOAN"
                icon={require('../assets/tab/loan.png')}
              />
            ),
          }}
        />
      )}

      {/* PARTNER + EMPLOYEE */}
      {(role === 'PARTNER' || role === 'EMPLOYEE') && (
        <Tab.Screen
          name="Leads"
          component={LeadsScreen}
          initialParams={{ role }}

          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon
                focused={focused}
                label="LEADS"
                icon={require('../assets/tab/loan.png')}
              />
            ),
          }}
        />
      )}



      {/* PARTNER + EMPLOYEE */}
      {(role === 'PARTNER' || role === 'EMPLOYEE') && (
        <Tab.Screen
          name="Wallet"
          component={WalletScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon
                focused={focused}
                label="WALLET"
                icon={require('../assets/tab/wallet.png')}
              />
            ),
          }}
        />
      )}

      {/* PROFILE (COMMON) */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        initialParams={{ role }}

        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              focused={focused}
              label="PROFILE"
              icon={require('../assets/tab/profile.png')}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}