import Constants from 'expo-constants';
import axios from 'axios';

const extra: any = Constants?.expoConfig?.extra || {};
export const API_BASE = extra.apiBase || process.env.EXPO_PUBLIC_API_BASE || 'http://localhost:8000';

export const api = axios.create({ baseURL: API_BASE });

export function bearer(token?: string){
  return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
}
