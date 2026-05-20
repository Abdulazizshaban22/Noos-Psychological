import React, { useState } from 'react';
import { View, Text, TextInput, Button } from 'react-native';
import { WebView } from 'react-native-webview';
import Constants from 'expo-constants';

export default function RoomScreen(){
  const [roomId, setRoomId] = useState('123');
  const webBase = (Constants?.expoConfig?.extra as any)?.webRoomBase || 'http://localhost:3000/room';
  const [go, setGo] = useState(false);
  return (
    <View style={{ flex:1, backgroundColor:'#0b0b0f' }}>
      {!go ? (
        <View style={{ padding:16 }}>
          <Text style={{ color:'#fff', fontSize:22, fontWeight:'800', marginBottom:8 }}>غرفة الجلسة</Text>
          <TextInput value={roomId} onChangeText={setRoomId} placeholder="Room ID" placeholderTextColor="#888" style={{ color:'#fff', borderColor:'#333', borderWidth:1, padding:12, borderRadius:8, marginBottom:8 }} />
          <Button title="دخول الغرفة" onPress={()=>setGo(true)} />
          <Text style={{ color:'#aaa', marginTop:8 }}>يتم فتح واجهة الغرفة من تطبيق الويب داخل WebView مع دعم RTC.</Text>
        </View>
      ) : (
        <WebView source={{ uri: `${webBase}/${roomId}` }} style={{ flex:1 }} allowsInlineMediaPlayback mediaPlaybackRequiresUserAction={False} />
      )}
    </View>
  );
}
