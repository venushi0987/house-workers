import axios from 'axios';
import { Platform } from 'react-native';

import Constants from 'expo-constants';

// Determine host IP dynamically for physical devices during development,
// or use an environment variable if defined.
const getDevIp = () => {
  const hostUri = Constants.expoConfig?.hostUri;
  return hostUri ? hostUri.split(':')[0] : 'localhost';
};

const API_URL = process.env.EXPO_PUBLIC_API_URL || (
  Platform.OS === 'web' 
    ? 'http://localhost:5000/api' 
    : `http://${getDevIp()}:5000/api`
);

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject JWT token from localStorage/SecureStore
api.interceptors.request.use(
  (config) => {
    if (Platform.OS === 'web') {
      const token = localStorage.getItem('userToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;