import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, Button, FlatList } from 'react-native';
import axios from 'axios';

export default function JournalsScreen(){
  const [entries,setEntries]=useState<any[]>([]);
  const [text,setText]=useState('');
  const [insight,setInsight]=useState<any>(null);

  const load=()=> axios.get('http://localhost:4004/api/journals').then(r=>setEntries(r.data||[]));
  useEffect(()=>{ load(); },[]);

  const save=async()=>{ await axios.post('http://localhost:4004/api/journals',{ text }); setText(''); load(); };
  const analyze=async()=>{
    const r = await axios.post('http://localhost:8000/analyze', { text, use_onnx: true });
    setInsight(r.data);
  };

  return (
    <View style={{ flex:1, padding:16, backgroundColor:'#0b0b0f' }}>
      <Text style={{ color:'#fff', fontSize:24, fontWeight:'800', marginBottom:12 }}>اليوميات</Text>
      <TextInput value={text} onChangeText={setText} placeholder="اكتب هنا..." placeholderTextColor="#888" style={{ color:'#fff', borderColor:'#333', borderWidth:1, padding:12, borderRadius:8, marginBottom:8 }} />
      <View style={{ flexDirection:'row', gap:8 }}>
        <Button title="حفظ" onPress={save} />
        <Button title="تحليل" onPress={analyze} />
      </View>
      {insight && <Text style={{ color:'#0f0', marginTop:8 }}>Nôus Score: {insight.nous_score}</Text>}
      <FlatList
        data={entries}
        keyExtractor={(i)=>i.id}
        renderItem={({item})=>(<View style={{ padding:10, borderColor:'#222', borderWidth:1, borderRadius:8, marginTop:8 }}><Text style={{ color:'#fff' }}>{item.text}</Text></View>)}
      />
    </View>
  );
}
