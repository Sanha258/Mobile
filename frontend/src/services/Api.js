import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configuração da API
// Para Android emulador: http://10.0.2.2:3000
// Para iOS emulador: http://localhost:3000
// Para dispositivo físico: IP da sua máquina na rede local
const API_URL = 'http://10.0.2.2:3000/api'; // Android emulator

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Interceptor para adicionar token JWT em todas as requisições
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('@PasswordManager:token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para tratar erros de autenticação
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expirado ou inválido
      await AsyncStorage.multiRemove(['@PasswordManager:token', '@PasswordManager:user']);
      // Redirecionar para login (isso será tratado no componente)
    }
    return Promise.reject(error);
  }
);

// Serviços de Autenticação
export const authService = {
  // Cadastro de usuário
  signup: async (userData) => {
    const response = await api.post('/auth/signup', userData);
    return response.data;
  },

  // Login de usuário
  signin: async (credentials) => {
    const response = await api.post('/auth/signin', credentials);
    return response.data;
  },

  // Logout
  logout: async () => {
    await AsyncStorage.multiRemove(['@PasswordManager:token', '@PasswordManager:user']);
  },

  // Verificar se usuário está autenticado
  isAuthenticated: async () => {
    const token = await AsyncStorage.getItem('@PasswordManager:token');
    return token !== null;
  },

  // Salvar dados do usuário após login
  saveUserData: async (token, user) => {
    await AsyncStorage.setItem('@PasswordManager:token', token);
    await AsyncStorage.setItem('@PasswordManager:user', JSON.stringify(user));
  },

  // Buscar dados do usuário logado
  getUserData: async () => {
    const userJson = await AsyncStorage.getItem('@PasswordManager:user');
    return userJson ? JSON.parse(userJson) : null;
  },

  // Buscar token
  getToken: async () => {
    return await AsyncStorage.getItem('@PasswordManager:token');
  }
};

export default api;