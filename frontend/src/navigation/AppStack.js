import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, ActivityIndicator } from 'react-native'; // Add these imports

import Login from '../screens/Login';
import RoleTabs from './RoleTabs';
import Register from '../screens/Register';
import NewLeads from "../screens/NewLeads";
import CreateLoan from "../screens/CreateLoan";
import CreateLoan1 from "../screens/CreateLoan1";
import CreateLoan2 from "../screens/CreateLoan2";
import CreateLoan3 from "../screens/CreateLoan3";
import CreateLoan_Vehicle from "../screens/CreateLoan_Vehicle";
import CreateLoan_RC from "../screens/CreateLoan_RC";
import TaskDetail from "../screens/TaskDetail";
import UpdateProfile from "../screens/UpdateProfile";
import PersonalLoan from "../screens/Customer/PersonalLoan"
import PersonalLoan1 from "../screens/Customer/PersonalLoan1"
import PersonalLoan2 from "../screens/Customer/PersonalLoan2"
import PersonalLoanKyc from "../screens/Customer/PersonalLoanKyc"
import PersonalLoan3 from "../screens/Customer/PersonalLoan3"
import PersonalLoanStatus from "../screens/Customer/PersonalLoanStatus"
import Instant from "../screens/Customer/Instant"
import Instant1 from "../screens/Customer/Instant1"
import InstantKyc from "../screens/Customer/InstantKyc"
import InstantFinal from "../screens/Customer/InstantFinal"
import MyLoans from "../screens/Customer/MyLoans"
import WalletScreen from "../screens/Tabs/WalletScreen"
import Notification from "../screens/Notification"
import Message from "../screens/Message"
import EliteScreen from "../screens/EliteScreen"
import Elite1Screen from "../screens/Elite1Screen"
import Elite2Screen from "../screens/Elite2Screen"
import Elite3Screen from "../screens/Elite3Screen"
import CreditScreen from "../screens/CreditScreen"
import Splash from "../screens/Splash"
import { useAuth } from '../constants/AuthContext';
import COLORS from '../constants/colors';

const Stack = createNativeStackNavigator();

const AppStack = () => {
  const { userToken, isLoading, userRole } = useAuth();
  if (isLoading) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: '#070B1E',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
      </View>
    );
  }
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      {userToken ? (
        // --- AUTHENTICATED SCREENS (PRIVATE) ---
        <>
          <Stack.Screen
            name="Tabs"
            component={RoleTabs}
            initialParams={{ role: userRole }}
          />
          <Stack.Screen name="NewLeads" component={NewLeads} />
          <Stack.Screen name="CreateLoan" component={CreateLoan} />
          <Stack.Screen name="CreateLoan1" component={CreateLoan1} />
          <Stack.Screen name="CreateLoan2" component={CreateLoan2} />
          <Stack.Screen name="CreateLoan3" component={CreateLoan3} />
          <Stack.Screen name="CreateLoan_Vehicle" component={CreateLoan_Vehicle} />
          <Stack.Screen name="CreateLoan_RC" component={CreateLoan_RC} />
          <Stack.Screen name="TaskDetail" component={TaskDetail} />
          <Stack.Screen name="UpdateProfile" component={UpdateProfile} />
          <Stack.Screen name="PersonalLoan" component={PersonalLoan} />
          <Stack.Screen name="PersonalLoan1" component={PersonalLoan1} />
          <Stack.Screen name="PersonalLoan2" component={PersonalLoan2} />
          <Stack.Screen name="PersonalLoan3" component={PersonalLoan3} />
          <Stack.Screen name="PersonalLoanKyc" component={PersonalLoanKyc} />
          <Stack.Screen name="PersonalLoanStatus" component={PersonalLoanStatus} />
          <Stack.Screen name="Instant" component={Instant} />
          <Stack.Screen name="Instant1" component={Instant1} />
          <Stack.Screen name="InstantKyc" component={InstantKyc} />
          <Stack.Screen name="InstantFinal" component={InstantFinal} />
          <Stack.Screen name="MyLoans" component={MyLoans} />
          <Stack.Screen name="Wallet" component={WalletScreen} />
          <Stack.Screen name="Notification" component={Notification} />
          <Stack.Screen name="Message" component={Message} />
          <Stack.Screen name="EliteScreen" component={EliteScreen} />
          <Stack.Screen name="Elite1Screen" component={Elite1Screen} />
          <Stack.Screen name="Elite2Screen" component={Elite2Screen} />
          <Stack.Screen name="Elite3Screen" component={Elite3Screen} />
          <Stack.Screen name="CreditScreen" component={CreditScreen} />
        </>
      ) : (
        // --- PUBLIC SCREENS (NO TOKEN) ---
        <>
          <Stack.Screen name="Splash" component={Splash} />
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Register" component={Register} />
        </>
      )}



    </Stack.Navigator>
  );
};

export default AppStack;
