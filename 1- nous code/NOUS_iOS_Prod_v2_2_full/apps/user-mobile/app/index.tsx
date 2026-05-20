import React from 'react';
import { View, Text } from 'react-native';
import { Link } from 'expo-router';

export default function Home(){
  return (<View style={{ flex:1, backgroundColor:'#0b0b0f', padding:20 }}>
    <Text style={{ color:'#fff', fontSize:26, fontWeight:'800' }}>NOÛS</Text>
    <Text style={{ color:'#aaa', marginBottom:12 }}>مرحبًا بك — اختر شاشة:</Text>
    <Link href="/auth/login"><Text style={{ color:'#1f8a70', marginBottom:8 }}>• تسجيل الدخول</Text></Link>
    <Link href="/dashboard"><Text style={{ color:'#1f8a70', marginBottom:8 }}>• لوحة التحكم</Text></Link>
    <Link href="/journals"><Text style={{ color:'#1f8a70', marginBottom:8 }}>• اليوميات</Text></Link>
    <Link href="/sessions"><Text style={{ color:'#1f8a70', marginBottom:8 }}>• الجلسات</Text></Link>
    <Link href="/coach"><Text style={{ color:'#1f8a70', marginBottom:8 }}>• Mind Coach</Text></Link>
    <Link href="/room"><Text style={{ color:'#1f8a70', marginBottom:8 }}>• الغرفة</Text></Link>
    <Link href="/settings"><Text style={{ color:'#1f8a70' }}>• الإعدادات</Text></Link>
  </View>);
}
