import React, { useEffect } from 'react';
import { testFirestoreConnection } from './config';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { BikeProvider } from './src/context/BikeContext';
import MainNavigator from './src/components/MainNavigator';

export default function App() {
  useEffect(() => {
    testFirestoreConnection();
  }, []);
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <BikeProvider>
          <NavigationContainer>
            <MainNavigator />
            <StatusBar style="auto" />
          </NavigationContainer>
        </BikeProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
