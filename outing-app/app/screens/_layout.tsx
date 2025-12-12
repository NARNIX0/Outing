import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAuth } from '../hooks/useAuth';
import SplashScreen from './SplashScreen';
import OnboardingScreen from './OnboardingScreen';
import TabNavigator from '../(tabs)/_layout';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  App: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  const { user, isLoading } = useAuth();
  const [minSplashTimePassed, setMinSplashTimePassed] = useState(false);

  // Ensure splash screen shows for at least 1 second
  useEffect(() => {
    const timer = setTimeout(() => {
      setMinSplashTimePassed(true);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const showSplash = isLoading || !minSplashTimePassed;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {showSplash ? (
          <Stack.Screen name="Splash" component={SplashScreen} />
        ) : user ? (
          <Stack.Screen name="App" component={TabNavigator} />
        ) : (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
