import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Switch, Text, View } from 'react-native';

import { api } from '@/api/client';
import type { Heading } from '@/api/types';
import { usePriceList } from '@/state/price-list';
import { colours, space } from '@/ui/theme';

/** Each heading is a menu (e.g. "Breakfast"); switching it off hides it and its sections on the page. */
export default function Menus() {
  const { list, loading, load, change } = usePriceList();
  const [saving, setSaving] = useState('');

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const headings = (list?.entries ?? []).filter((entry): entry is Heading => entry.type === 'heading');

  const toggle = async (heading: Heading, visible: boolean) => {
    setSaving(heading.id);
    await change((revision) => api.updateHeading(revision, heading.id, { visible }));
    setSaving('');
  };

  return (
    <FlatList
      data={headings}
      keyExtractor={(heading) => heading.id}
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      ListHeaderComponent={<Text style={styles.lead}>Switch a menu off to hide it from your page straight away.</Text>}
      ListEmptyComponent={loading ? undefined : <Text style={styles.lead}>Your price list has no menus (headings) yet.</Text>}
      renderItem={({ item: heading }) => (
        <View style={styles.row}>
          <View style={styles.text}>
            <Text style={styles.title}>{heading.title}</Text>
            <Text style={styles.state}>{heading.visible ? 'On your page' : 'Hidden'}</Text>
          </View>
          <Switch
            value={heading.visible}
            disabled={saving === heading.id}
            onValueChange={(value) => toggle(heading, value)}
            trackColor={{ true: colours.blue }}
          />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.sm },
  lead: { color: colours.muted, marginBottom: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colours.surface,
    borderRadius: 12,
    padding: space.md,
    borderWidth: 1,
    borderColor: colours.line,
  },
  text: { flex: 1 },
  title: { fontSize: 17, fontWeight: '600', color: colours.ink },
  state: { color: colours.muted, marginTop: 2 },
});
