import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

const LOCAL_IP = '192.168.2.108'; 

const getApiUrl = () => {
  if (Constants.executionEnvironment === 'storeClient' && Platform.OS !== 'web') {
    return `http://${LOCAL_IP}:3000/api`;
  }
  if (Platform.OS === 'android' && !Constants.isDevice) {
    return 'http://10.0.2.2:3000/api';
  }
  if (Platform.OS === 'web') {
    return 'http://localhost:3000/api';
  }
  return 'http://localhost:3000/api';
};

const API_URL = getApiUrl();

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 10000,
});

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('@PasswordManager:token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      await AsyncStorage.multiRemove(['@PasswordManager:token', '@PasswordManager:user']);
    }
    return Promise.reject(error);
  }
);

export const authService = {
  signup: (userData) => api.post('/auth/signup', userData).then(res => res.data),
  signin: (credentials) => api.post('/auth/signin', credentials).then(res => res.data),
  logout: () => AsyncStorage.multiRemove(['@PasswordManager:token', '@PasswordManager:user']),
  isAuthenticated: async () => !!(await AsyncStorage.getItem('@PasswordManager:token')),
  saveUserData: (token, user) => Promise.all([
    AsyncStorage.setItem('@PasswordManager:token', token),
    AsyncStorage.setItem('@PasswordManager:user', JSON.stringify(user))
  ]),
  getUserData: async () => {
    const userJson = await AsyncStorage.getItem('@PasswordManager:user');
    return userJson ? JSON.parse(userJson) : null;
  },
  getToken: () => AsyncStorage.getItem('@PasswordManager:token')
};

export const passwordService = {
  savePassword: (appName, password) => 
    api.post('/passwords', { app_name: appName, password }).then(res => res.data),
  getPasswords: () => api.get('/passwords').then(res => res.data),
  deletePassword: (id) => api.delete(`/passwords/${id}`).then(res => res.data)   
};

export default api;