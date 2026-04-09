import axios from 'axios';
import { Platform } from 'react-native';

import BASE_URL from '../constants/api';
import AsyncStorage from '@react-native-async-storage/async-storage';

const client = axios.create({
  baseURL: BASE_URL,
});

// Add a request interceptor to attach the token
client.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('access_token');
      console.log('🔐 Interceptor Token Check:', token ? 'Found' : 'Missing');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error fetching token for API request:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default client;
