import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

import { SignedInOnly } from '@/ui/SignedInOnly';
import { colours } from '@/ui/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];

function TabIcon({ name, color, size }: { name: IconName; color: ColorValue; size: number }) {
  return <Ionicons name={name} color={color as string} size={size} />;
}

const icon = (name: IconName) => {
  const Icon = ({ color, size }: { color: ColorValue; size: number }) => <TabIcon name={name} color={color} size={size} />;
  Icon.displayName = `TabIcon(${name})`;
  return Icon;
};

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
        <Tabs.Screen name="index" options={{ title: 'Home', tabBarIcon: icon('home-outline') }} />
        <Tabs.Screen name="list" options={{ title: 'Price list', tabBarIcon: icon('list-outline') }} />
        <Tabs.Screen name="menus" options={{ title: 'Menus', tabBarIcon: icon('toggle-outline') }} />
        <Tabs.Screen name="print" options={{ title: 'QR & PDF', tabBarIcon: icon('qr-code-outline') }} />
      </Tabs>
    </SignedInOnly>
  );
}
