import React, { useEffect, useState } from 'react';
import { View, Text, FlatList } from 'react-native';
import { api } from '../lib/api';

export default function Sessions(){
  const [items,setItems]=useState<any[]>([]);
  useEffect(()=>{ (async()=>{
    try{ const r = await api.get('/api/sessions'); setItems(r.data||[]); }catch{}
  })(); },[]);

  return (<View style={{ flex:1, backgroundColor:'#0b0b0f', padding:20 }}>
    <Text style={{ color:'#fff', fontSize:22, fontWeight:'800' }}>الجلسات</Text>
    <FlatList data={items} keyExtractor={(i)=>i.id} renderItem={({item})=> (
      <View style={{ padding:12, borderColor:'#222', borderWidth:1, borderRadius:8, marginVertical:8 }}>
        <Text style={{ color:'#fff', fontWeight:'700' }}>{item.topic}</Text>
        <Text style={{ color:'#aaa' }}>{new Date(item.startsAt).toLocaleString('ar')}</Text>
      </View>
    )} />
  </View>);
}
