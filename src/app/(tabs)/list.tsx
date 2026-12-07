import { Ionicons } from '@expo/vector-icons';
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
  const [kind, setKind] = useState<'section' | 'heading'>('section');

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const entries = list?.entries ?? [];

  const add = async () => {
    const name = title.trim();
    if (!name) return;
    const ok = await change((revision) =>
      kind === 'heading' ? api.addHeading(revision, name) : api.addSection(revision, name),
    );
    if (ok) setTitle('');
  };

  // Positions are 1-based: moving up from index i lands at position i, down at i + 2.
  const move = (id: string, index: number, direction: -1 | 1) =>
    change((revision) => api.move(revision, id, direction < 0 ? index : index + 2));

  const arrows = (id: string, index: number) => (
    <View style={styles.arrows}>
      <Pressable
        accessibilityLabel="Move up"
        hitSlop={8}
        disabled={index === 0}
        onPress={() => move(id, index, -1)}
      >
        <Ionicons name="chevron-up" size={20} color={index === 0 ? colours.line : colours.blue} />
      </Pressable>
      <Pressable
        accessibilityLabel="Move down"
        hitSlop={8}
        disabled={index === entries.length - 1}
        onPress={() => move(id, index, 1)}
      >
        <Ionicons name="chevron-down" size={20} color={index === entries.length - 1 ? colours.line : colours.blue} />
      </Pressable>
    </View>
  );

  return (
    <FlatList
      data={entries}
      keyExtractor={(entry) => entry.id}
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      renderItem={({ item: entry, index }) =>
        isSection(entry) ? (
          <View style={styles.row}>
            <Link href={{ pathname: '/section/[id]', params: { id: entry.id } }} asChild>
              <Pressable style={styles.section}>
                <Text style={styles.sectionTitle}>{entry.title}</Text>
                <Text style={styles.count}>{entry.items.length} items ›</Text>
              </Pressable>
            </Link>
            {arrows(entry.id, index)}
          </View>
        ) : (
          <View style={[styles.row, styles.headingRow]}>
            <View style={styles.heading}>
              <Text style={styles.headingTitle}>{entry.title}</Text>
              {!entry.visible ? <Text style={styles.hidden}>Hidden</Text> : null}
            </View>
            {arrows(entry.id, index)}
          </View>
        )
      }
      ListFooterComponent={
        <View style={styles.add}>
          <View style={styles.kinds}>
            {(['section', 'heading'] as const).map((value) => (
              <Pressable
                key={value}
                accessibilityRole="radio"
                accessibilityState={{ selected: kind === value }}
                onPress={() => setKind(value)}
                style={[styles.kind, kind === value && styles.kindOn]}
              >
                <Text style={[styles.kindText, kind === value && styles.kindTextOn]}>
                  {value === 'section' ? 'Section' : 'Heading (menu)'}
                </Text>
              </Pressable>
            ))}
          </View>
          <TextInput
            style={styles.input}
            placeholder={kind === 'section' ? 'New section, e.g. Desserts' : 'New menu, e.g. Lunch'}
            value={title}
            onChangeText={setTitle}
            onSubmitEditing={add}
          />
          {kind === 'heading' ? (
            <Text style={styles.note}>A heading goes at the end and groups the sections you move below it.</Text>
          ) : null}
          <Button title={kind === 'section' ? 'Add section' : 'Add heading'} onPress={add} disabled={!title.trim()} />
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
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  headingRow: { marginTop: space.md },
  arrows: { gap: 2 },
  heading: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: space.xs,
  },
  headingTitle: { fontSize: 13, fontWeight: '800', letterSpacing: 1, color: colours.blue, textTransform: 'uppercase' },
  hidden: { fontSize: 12, color: colours.muted },
  section: {
    flex: 1,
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
  kinds: { flexDirection: 'row', gap: space.sm },
  kind: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colours.line,
    backgroundColor: colours.surface,
    alignItems: 'center',
  },
  kindOn: { backgroundColor: colours.blueSoft, borderColor: colours.blue },
  kindText: { color: colours.ink },
  kindTextOn: { color: colours.blue, fontWeight: '700' },
  input: {
    backgroundColor: colours.surface,
    borderWidth: 1,
    borderColor: colours.line,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  note: { color: colours.muted, fontSize: 13 },
  empty: { color: colours.muted, textAlign: 'center', marginTop: space.lg },
});
