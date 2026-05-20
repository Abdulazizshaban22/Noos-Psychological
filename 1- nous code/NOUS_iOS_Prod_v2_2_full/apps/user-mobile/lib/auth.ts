import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { api } from './api';

type AuthState = {
  token?: string | null;
  email?: string | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
};

export const useAuth = create<AuthState>((set,get)=> ({
  token: null, email: null,
  async hydrate(){
    const token = await SecureStore.getItemAsync('token');
    const email = await SecureStore.getItemAsync('email');
    set({ token, email });
  },
  async login(email, password){
    try{
      const r = await api.post('/api/auth/login', { email, password });
      const token = r.data?.access_token;
      if(token){
        await SecureStore.setItemAsync('token', token);
        await SecureStore.setItemAsync('email', email);
        set({ token, email });
        return true;
      }
    }catch(e){}
    return false;
  },
  async logout(){
    await SecureStore.deleteItemAsync('token');
    await SecureStore.deleteItemAsync('email');
    set({ token:null, email:null });
  }
}));
