import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import LoginScreen from './screens/LoginScreen';
import SessionsScreen from './screens/SessionsScreen';
import JournalsScreen from './screens/JournalsScreen';
import RoomScreen from './screens/RoomScreen';

const Tab = createBottomTabNavigator();

export default function App(){
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={{ headerShown: false }}>
        <Tab.Screen name="Login" component={LoginScreen} options={{ title: 'الدخول' }} />
        <Tab.Screen name="Sessions" component={SessionsScreen} options={{ title: 'الجلسات' }} />
        <Tab.Screen name="Journals" component={JournalsScreen} options={{ title: 'اليوميات' }} />
        <Tab.Screen name="Room" component={RoomScreen} options={{ title: 'الغرفة' }} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
