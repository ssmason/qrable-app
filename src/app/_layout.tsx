import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider } from '@/state/auth';
import { PriceListProvider } from '@/state/price-list';
import { colours } from '@/ui/theme';

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <PriceListProvider>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerStyle: { backgroundColor: colours.blue },
              headerTintColor: '#fff',
              contentStyle: { backgroundColor: colours.background },
            }}
          >
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="section/[id]" options={{ title: 'Section' }} />
            <Stack.Screen name="devices" options={{ title: 'Signed-in phones' }} />
            <Stack.Screen name="support/index" options={{ title: 'Help & support' }} />
            <Stack.Screen name="support/[id]" options={{ title: 'Support' }} />
          </Stack>
        </PriceListProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
