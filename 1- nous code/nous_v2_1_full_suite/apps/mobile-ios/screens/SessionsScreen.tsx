import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import axios from 'axios';

export default function SessionsScreen(){
  const [sessions,setSessions]=useState<any[]>([]);
  useEffect(()=>{
    axios.get('http://localhost:4002/api/sessions').then(r=>setSessions(r.data||[])).catch(()=>{});
  },[]);
  return (
    <View style={{ flex:1, padding:16, backgroundColor:'#0b0b0f' }}>
      <Text style={{ color:'#fff', fontSize:24, fontWeight:'800', marginBottom:12 }}>جلساتك</Text>
      <FlatList
        data={sessions}
        keyExtractor={(item)=>item.id}
        renderItem={({item})=> (
          <View style={{ padding:12, borderColor:'#222', borderWidth:1, borderRadius:8, marginBottom:10 }}>
            <Text style={{ color:'#fff', fontWeight:'700' }}>{item.topic}</Text>
            <Text style={{ color:'#aaa' }}>{new Date(item.startsAt).toLocaleString('ar')}</Text>
          </View>
        )}
      />
    </View>
  );
}
