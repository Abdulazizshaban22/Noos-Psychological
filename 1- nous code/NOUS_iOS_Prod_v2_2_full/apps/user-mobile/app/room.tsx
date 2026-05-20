import React, { useState } from 'react';
import { View, Text, TextInput, Button } from 'react-native';
import { WebView } from 'react-native-webview';
import Constants from 'expo-constants';

export default function Room(){
  const [roomId,setRoomId]=useState('123');
  const [go,setGo]=useState(false);
  const webBase = (Constants.expoConfig?.extra as any)?.webRoomBase || 'http://localhost:3000/room';
  return (<View style={{ flex:1, backgroundColor:'#0b0b0f', padding:20 }}>
    {!go ? (<>
      <Text style={{ color:'#fff', fontSize:22, fontWeight:'800' }}>غرفة الجلسة</Text>
      <TextInput value={roomId} onChangeText={setRoomId} placeholder="Room ID" placeholderTextColor="#888"
        style={{ color:'#fff', borderColor:'#333', borderWidth:1, padding:12, borderRadius:8, marginVertical:10 }} />
      <Button title="دخول الغرفة" onPress={()=>setGo(true)} />
    </>) : <WebView style={{ flex:1 }} source={{ uri: `${webBase}/${roomId}` }} allowsInlineMediaPlayback />}
  </View>);
}
