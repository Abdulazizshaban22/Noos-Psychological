import Constants from 'expo-constants';
import axios from 'axios';

const apiBase = (Constants?.expoConfig?.extra as any)?.apiBase || 'http://localhost';
export const api = axios.create({ baseURL: apiBase });

export const endpoints = {
  login: '/api/auth/login',
  sessions: '/api/sessions',
  journals: '/api/journals',
  insightsAnalyze: '/analyze'
};
