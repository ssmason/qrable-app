import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Linking, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';

import { api } from '@/api/client';
import type { Me, Stats } from '@/api/types';
import { useAuth } from '@/state/auth';
import { usePriceList } from '@/state/price-list';
import { Button } from '@/ui/Button';
import { colours, space } from '@/ui/theme';

export default function Home() {
  const { signOut } = useAuth();
  const { undo } = usePriceList();
  const [me, setMe] = useState<Me | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [who, numbers] = await Promise.all([api.me(), api.stats()]);
      setMe(who);
      setStats(numbers);
    } catch {
      // Signed-out errors are handled by the API client; others show on pull to refresh.
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
    >
      <View style={styles.hero}>
        <Text style={styles.welcome}>Welcome back</Text>
        <Text style={styles.name}>{me?.name ?? ' '}</Text>
        <Text style={styles.status}>{me ? (me.live ? 'Your page is live' : 'Your page is not live yet') : ' '}</Text>
      </View>

      <View style={styles.row}>
        <Tile label="Visits (7 days)" value={stats?.last_7_days.views} />
        <Tile label="QR scans (7 days)" value={stats?.last_7_days.scans} />
      </View>
      <View style={styles.row}>
        <Tile label="Visits (30 days)" value={stats?.last_30_days.views} />
        <Tile label="QR scans (30 days)" value={stats?.last_30_days.scans} />
      </View>

      <View style={styles.actions}>
        <Button title="View my page" onPress={() => me && Linking.openURL(me.page_url)} disabled={!me} />
        <Button title="Undo last change" kind="secondary" onPress={undo} />
        <Button title="Help & support" kind="secondary" onPress={() => router.push('/support')} />
        <Button title="Signed-in phones" kind="secondary" onPress={() => router.push('/devices')} />
        <Button title="Sign out" kind="danger" onPress={signOut} />
      </View>
    </ScrollView>
  );
}

function Tile({ label, value }: { label: string; value?: number }) {
  return (
    <View style={styles.tile}>
      <Text style={styles.tileValue}>{value ?? '–'}</Text>
      <Text style={styles.tileLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.md },
  hero: { backgroundColor: colours.blue, borderRadius: 16, padding: space.lg },
  welcome: { color: '#fff', opacity: 0.85 },
  name: { color: '#fff', fontSize: 26, fontWeight: '800', marginTop: space.xs },
  status: { color: '#fff', marginTop: space.sm },
  row: { flexDirection: 'row', gap: space.md },
  tile: {
    flex: 1,
    backgroundColor: colours.surface,
    borderRadius: 14,
    padding: space.md,
    borderWidth: 1,
    borderColor: colours.line,
  },
  tileValue: { fontSize: 28, fontWeight: '800', color: colours.ink },
  tileLabel: { color: colours.muted, marginTop: space.xs },
  actions: { gap: space.sm, marginTop: space.sm },
});
