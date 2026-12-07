import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';

import { api } from '@/api/client';
import type { Device } from '@/api/types';
import { Button } from '@/ui/Button';
import { SignedInOnly } from '@/ui/SignedInOnly';
import { colours, space } from '@/ui/theme';

export default function DevicesScreen() {
  return (
    <SignedInOnly>
      <Devices />
    </SignedInOnly>
  );
}

function Devices() {
  const [devices, setDevices] = useState<Device[]>([]);

  const load = useCallback(async () => {
    try {
      setDevices((await api.devices()).devices);
    } catch (error) {
      Alert.alert('Could not load your phones', (error as Error).message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const forget = (device: Device) =>
    Alert.alert(`Sign out ${device.name || 'this phone'}?`, undefined, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await api.forgetDevice(device.id).catch(() => undefined);
          load();
        },
      },
    ]);

  return (
    <FlatList
      data={devices}
      keyExtractor={(device) => device.id}
      contentContainerStyle={styles.body}
      ListHeaderComponent={<Text style={styles.lead}>Phones signed in to your Qrable account.</Text>}
      renderItem={({ item: device }) => (
        <View style={styles.row}>
          <Text style={styles.name}>
            {device.name || 'Phone'}
            {device.this_device ? ' (this phone)' : ''}
          </Text>
          <Text style={styles.meta}>Last used {new Date(device.last_used * 1000).toLocaleString()}</Text>
          {!device.this_device ? <Button title="Sign out" kind="danger" onPress={() => forget(device)} /> : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.sm },
  lead: { color: colours.muted, marginBottom: space.sm },
  row: {
    backgroundColor: colours.surface,
    borderRadius: 12,
    padding: space.md,
    gap: space.xs,
    borderWidth: 1,
    borderColor: colours.line,
  },
  name: { fontSize: 16, fontWeight: '600', color: colours.ink },
  meta: { color: colours.muted, marginBottom: space.xs },
});
