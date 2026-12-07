import { Tabs } from 'expo-router';

import { SignedInOnly } from '@/ui/SignedInOnly';
import { colours } from '@/ui/theme';

export default function TabsLayout() {
  return (
    <SignedInOnly>
      <Tabs
        screenOptions={{
          headerStyle: { backgroundColor: colours.blue },
          headerTintColor: '#fff',
          tabBarActiveTintColor: colours.blue,
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Home' }} />
        <Tabs.Screen name="list" options={{ title: 'Price list' }} />
        <Tabs.Screen name="menus" options={{ title: 'Menus' }} />
      </Tabs>
    </SignedInOnly>
  );
}
