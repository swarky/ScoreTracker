// ─── App Entry Point ──────────────────────────────────────────────────────────
// Sets up the navigation container and the stack navigator with both screens.
// GestureHandlerRootView is required by react-native-gesture-handler (used by
// the stack navigator for swipe-back gestures).

import React from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

import { RootStackParamList } from './src/types';
import WelcomeScreen from './src/screens/WelcomeScreen';
import GameScreen from './src/screens/GameScreen';

// Create the typed stack navigator
const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    // GestureHandlerRootView must wrap the entire tree
    <GestureHandlerRootView style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Welcome"
          screenOptions={{ headerShown: false }} // We draw our own headers
        >
          <Stack.Screen name="Welcome" component={WelcomeScreen} />
          <Stack.Screen name="Game" component={GameScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}
