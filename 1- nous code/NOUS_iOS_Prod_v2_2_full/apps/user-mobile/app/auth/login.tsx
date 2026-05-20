import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, Alert } from 'react-native';
import { useAuth } from '../../lib/auth';
import { router } from 'expo-router';

export default function Login(){
  const { login, hydrate, token } = useAuth();
  const [email,setEmail] = useState('demo@nous.local');
  const [password,setPassword] = useState('password');
  useEffect(()=>{ hydrate(); },[]);
  useEffect(()=>{ if(token) router.replace('/dashboard'); },[token]);
  return (<View style={{ flex:1, backgroundColor:'#0b0b0f', padding:20 }}>
    <Text style={{ color:'#fff', fontSize:24, fontWeight:'800' }}>تسجيل الدخول</Text>
    <TextInput value={email} onChangeText={setEmail} placeholder="البريد" placeholderTextColor="#888"
      style={{ color:'#fff', borderColor:'#333', borderWidth:1, padding:12, borderRadius:8, marginVertical:10 }} />
    <TextInput value={password} onChangeText={setPassword} placeholder="كلمة المرور" placeholderTextColor="#888" secureTextEntry
      style={{ color:'#fff', borderColor:'#333', borderWidth:1, padding:12, borderRadius:8, marginBottom:10 }} />
    <Button title="دخول" onPress={async ()=>{
      const ok = await login(email, password);
      if(!ok) Alert.alert('خطأ','تعذر تسجيل الدخول');
    }} />
  </View>);
}
