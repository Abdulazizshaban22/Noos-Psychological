import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import { api, endpoints } from '../lib/api';

export default function LoginScreen(){
  const [email,setEmail]=useState('demo@nous.local');
  const [password,setPassword]=useState('password');
  const login = async ()=>{
    try{
      const r = await api.post(`http://localhost:4001${endpoints.login}`, { email, password });
      Alert.alert('تم', 'سجلنا دخولك بنجاح');
    }catch(e){ Alert.alert('خطأ', 'تعذر تسجيل الدخول'); }
  };
  return (
    <View style={{ flex:1, padding:16, gap:12, backgroundColor:'#0b0b0f' }}>
      <Text style={{ color:'#fff', fontSize:24, fontWeight:'800' }}>مرحبًا بك في نوس</Text>
      <TextInput value={email} onChangeText={setEmail} placeholder="البريد" placeholderTextColor="#888" style={{ color:'#fff', borderColor:'#333', borderWidth:1, padding:12, borderRadius:8 }} />
      <TextInput value={password} onChangeText={setPassword} placeholder="كلمة المرور" placeholderTextColor="#888" secureTextEntry style={{ color:'#fff', borderColor:'#333', borderWidth:1, padding:12, borderRadius:8 }} />
      <Button title="دخول" onPress={login} />
    </View>
  );
}
