import React, { useState } from 'react';
import { View, Text, Button } from 'react-native';
import { api } from '../lib/api';

export default function Coach(){
  const [tips,setTips]=useState<string[]>([]);
  return (<View style={{ flex:1, backgroundColor:'#0b0b0f', padding:20 }}>
    <Text style={{ color:'#fff', fontSize:22, fontWeight:'800' }}>Mind Coach</Text>
    <Button title="اقتراحات الآن" onPress={async ()=>{
      const r = await api.post('/suggest', { recent: [{ nous_score: 60, stress_index: 40, mood_delta: -0.1 }] });
      setTips(r.data?.tips||[]);
    }} />
    {tips.map((t,i)=> <Text key={i} style={{ color:'#0f0', marginTop:8 }}>• {t}</Text>)}
  </View>);
}
