import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AuthProvider, useAuth } from '@/lib/auth-context';
import { initDatabase } from '@/lib/database';
import LoginScreen from '@/screens/LoginScreen';
import MatchesScreen from '@/screens/MatchesScreen';
import MatchResultScreen from '@/screens/MatchResultScreen';
import CompetitionsScreen from '@/screens/CompetitionsScreen';
import PlayersScreen from '@/screens/PlayersScreen';
import ActivitiesScreen from '@/screens/ActivitiesScreen';
import NationalTeamsScreen from '@/screens/NationalTeamsScreen';
import { Text } from 'react-native';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  return <Text style={{ fontSize: 11, color: focused ? '#0f6b3f' : '#9ca3af', textAlign: 'center' }}>{label}</Text>;
}

function MatchesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="MatchesList" component={MatchesScreen} options={{ title: 'مبارياتي' }} />
      <Stack.Screen name="MatchResult" component={MatchResultScreen} options={{ title: 'إدخال النتيجة' }} />
    </Stack.Navigator>
  );
}

function AuthenticatedTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false, tabBarStyle: { direction: 'rtl' } }}>
      <Tab.Screen name="MatchesTab" component={MatchesStack} options={{ tabBarLabel: () => <TabIcon label="المباريات" focused={false} /> }} />
      <Tab.Screen name="CompetitionsTab" component={CompetitionsScreen} options={{ tabBarLabel: () => <TabIcon label="المنافسات" focused={false} />, headerShown: true, title: 'المنافسات' }} />
      <Tab.Screen name="PlayersTab" component={PlayersScreen} options={{ tabBarLabel: () => <TabIcon label="اللاعبون" focused={false} />, headerShown: true, title: 'اللاعبون' }} />
      <Tab.Screen name="ActivitiesTab" component={ActivitiesScreen} options={{ tabBarLabel: () => <TabIcon label="الأنشطة" focused={false} />, headerShown: true, title: 'الأنشطة' }} />
      <Tab.Screen name="NationalTeamsTab" component={NationalTeamsScreen} options={{ tabBarLabel: () => <TabIcon label="المنتخبات" focused={false} />, headerShown: true, title: 'المنتخبات' }} />
    </Tab.Navigator>
  );
}

function RootNavigator() {
  const { token, loading } = useAuth();

  if (loading) return null;

  return (
    <Stack.Navigator>
      {!token ? (
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'تسجيل الدخول' }} />
      ) : (
        <Stack.Screen name="Home" component={AuthenticatedTabs} options={{ headerShown: false }} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    initDatabase().finally(() => setReady(true));
  }, []);

  if (!ready) return null;

  return (
    <AuthProvider>
      <NavigationContainer>
        <StatusBar style="auto" />
        <RootNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
