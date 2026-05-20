import React, { useEffect, useState } from 'react';
import { View, Text } from 'react-native';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';

export default function Dashboard(){
  const [score,setScore] = useState<number>(0);
  const { token } = useAuth();

  useEffect(()=>{
    (async()=>{
      try{
        const r = await api.get('/api/metrics/today', token?{ headers:{Authorization:`Bearer ${token}`}}:{});
        setScore(r.data?.nous_score ?? 70);
      }catch{ setScore(70); }
    })();
  },[token]);

  return (<View style={{ flex:1, backgroundColor:'#0b0b0f', padding:20 }}>
    <Text style={{ color:'#fff', fontSize:22, fontWeight:'800' }}>لوحة التحكم</Text>
    <Text style={{ color:'#aaa', marginTop:6 }}>Nôus Score الحالي:</Text>
    <Text style={{ color:'#0f0', fontSize:64, fontWeight:'900' }}>{score}</Text>
  </View>);
}
