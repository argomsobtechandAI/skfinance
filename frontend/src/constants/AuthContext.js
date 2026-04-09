// contexts/AuthContext.js
import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [userToken, setUserToken] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredData();
  }, []);

  const loadStoredData = async () => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      const role = await AsyncStorage.getItem('user_role');
      const userId = await AsyncStorage.getItem('user_id');

      if (token && userId) {
        setUserToken(token);
        setUserRole(role);
      }
    } catch (error) {
      console.error('Error loading stored data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (token, userId, role) => {
    if (!token || !userId) {
      console.warn('❌ login() called with invalid data', { token, userId, role });
      return;
    }
    try {
      await AsyncStorage.multiSet([
        ['access_token', token],
        ['user_id', userId],
        ['user_role', role || ''],
      ]);
      setUserToken(token);
      setUserRole(role);
    } catch (error) {
      console.error('Error saving login data:', error);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.multiRemove([
        'access_token',
        'user_id',
        'user_role',
        'user_data',
      ]);
      setUserToken(null);
      setUserRole(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        userToken,
        userRole,
        isLoading,
        login,
        logout,
        setUserRole,
      }}>
      {children}
    </AuthContext.Provider>
  );
};