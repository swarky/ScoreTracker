// ─── App Entry Point ──────────────────────────────────────────────────────────
// Loads the Kalam hand-drawn font before rendering anything, so no screen ever
// flashes with the system font. Returns null during the brief load window.

import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { useFonts, Kalam_400Regular, Kalam_700Bold } from '@expo-google-fonts/kalam';

import { RootStackParamList } from './src/types';
import WelcomeScreen from './src/screens/WelcomeScreen';
import GameScreen from './src/screens/GameScreen';

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  // Load both Kalam weights. The app renders nothing until they are ready.
  const [fontsLoaded] = useFonts({ Kalam_400Regular, Kalam_700Bold });
  if (!fontsLoaded) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Welcome"
          screenOptions={{ headerShown: false }}
        >
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Game" component={GameScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
