import React, { useEffect, useState } from 'react';
import { View, Text, Button, Alert } from 'react-native';
import * as Notifications from 'expo-notifications';

export default function Settings(){
  const [token,setToken]=useState<string|undefined>(undefined);
  useEffect(()=>{
    Notifications.requestPermissionsAsync().then(async p=>{
      if(p.status==='granted'){
        const t = await Notifications.getExpoPushTokenAsync();
        setToken((t as any).data);
      }
    });
  },[]);

  return (<View style={{ flex:1, backgroundColor:'#0b0b0f', padding:20 }}>
    <Text style={{ color:'#fff', fontSize:22, fontWeight:'800' }}>الإعدادات</Text>
    <Text style={{ color:'#aaa', marginVertical:8 }}>Expo Push Token:</Text>
    <Text style={{ color:'#1f8a70' }}>{token||'—'}</Text>
    <Button title="إشعار تجريبي" onPress={()=> Alert.alert('تم','سيتم إرسال إشعار من خادمك عند دمجه.')} />
  </View>);
}
