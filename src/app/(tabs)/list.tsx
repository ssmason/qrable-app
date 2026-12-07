import { Link, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';

import { api } from '@/api/client';
import { isSection } from '@/api/types';
import { usePriceList } from '@/state/price-list';
import { Button } from '@/ui/Button';
import { colours, space } from '@/ui/theme';

export default function List() {
  const { list, loading, load, change } = usePriceList();
  const [title, setTitle] = useState('');

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const add = async () => {
    if (!title.trim()) return;
    if (await change((revision) => api.addSection(revision, title.trim()))) setTitle('');
  };

  return (
    <FlatList
      data={list?.entries ?? []}
      keyExtractor={(entry) => entry.id}
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      renderItem={({ item: entry }) =>
        isSection(entry) ? (
          <Link href={{ pathname: '/section/[id]', params: { id: entry.id } }} asChild>
            <Pressable style={styles.section}>
              <Text style={styles.sectionTitle}>{entry.title}</Text>
              <Text style={styles.count}>{entry.items.length} items ›</Text>
            </Pressable>
          </Link>
        ) : (
          <View style={styles.heading}>
            <Text style={styles.headingTitle}>{entry.title}</Text>
            {!entry.visible ? <Text style={styles.hidden}>Hidden</Text> : null}
          </View>
        )
      }
      ListFooterComponent={
        <View style={styles.add}>
          <TextInput
            style={styles.input}
            placeholder="New section, e.g. Desserts"
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={add}
          />
          <Button title="Add section" onPress={add} disabled={!title.trim()} />
        </View>
      }
      ListEmptyComponent={
        loading ? undefined : <Text style={styles.empty}>No sections yet. Add your first one below.</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.sm },
  heading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: space.md,
    paddingHorizontal: space.xs,
  },
  headingTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 1, color: colours.blue, textTransform: 'uppercase' },
  hidden: { fontSize: 12, color: colours.muted },
  section: {
    backgroundColor: colours.surface,
    borderRadius: 12,
    padding: space.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colours.line,
  },
  sectionTitle: { fontSize: 17, fontWeight: '600', color: colours.ink, flexShrink: 1 },
  count: { color: colours.muted },
  add: { marginTop: space.lg, gap: space.sm },
  input: {
    backgroundColor: colours.surface,
    borderWidth: 1,
    borderColor: colours.line,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  empty: { color: colours.muted, textAlign: 'center', marginTop: space.lg },
});
