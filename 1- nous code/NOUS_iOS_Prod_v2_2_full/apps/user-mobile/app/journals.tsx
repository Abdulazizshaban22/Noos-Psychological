import React, { useState } from 'react';
import { View, Text, TextInput, Button } from 'react-native';
import { api } from '../lib/api';

export default function Journals(){
  const [text,setText] = useState('');
  const [res,setRes] = useState<any>(null);

  const analyze = async () => {
    const r = await api.post('/analyze', { text, use_onnx: true });
    setRes(r.data);
  };

  return (<View style={{ flex:1, backgroundColor:'#0b0b0f', padding:20 }}>
    <Text style={{ color:'#fff', fontSize:22, fontWeight:'800' }}>اليوميات</Text>
    <TextInput value={text} onChangeText={setText} placeholder="اكتب هنا..." placeholderTextColor="#888"
      style={{ color:'#fff', borderColor:'#333', borderWidth:1, padding:12, borderRadius:8, marginVertical:10 }} />
    <Button title="تحليل" onPress={analyze} />
    {res && <View style={{ marginTop:10 }}>
      <Text style={{ color:'#0f0' }}>النتيجة: {res.nous_score} /100</Text>
      <Text style={{ color:'#aaa' }}>مزاج: {res.mood}</Text>
    </View>}
  </View>);
}
