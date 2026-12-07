import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { Alert, FlatList, Image, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { api } from '@/api/client';
import { isItem, isSection, type Item } from '@/api/types';
import { useAllergens } from '@/state/allergens';
import { usePriceList } from '@/state/price-list';
import { Button } from '@/ui/Button';
import { SignedInOnly } from '@/ui/SignedInOnly';
import { colours, space } from '@/ui/theme';

export default function SectionScreen() {
  return (
    <SignedInOnly>
      <SectionEditor />
    </SignedInOnly>
  );
}

function SectionEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { list, change } = usePriceList();
  const [editing, setEditing] = useState<number | null>(null);
  const [label, setLabel] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [allergens, setAllergens] = useState<string[]>([]);
  const allergenList = useAllergens();
  const [uploading, setUploading] = useState(false);

  const section = list?.entries.find((entry) => entry.id === id);

  if (!section || !isSection(section)) {
    return <Text style={styles.gone}>This section is no longer on your price list.</Text>;
  }

  const startEdit = (index: number, item: Item) => {
    setEditing(index);
    setLabel(item.label);
    setPrice(item.price ?? '');
    setDescription(item.description);
    setAllergens(item.allergens);
  };

  const startNew = () => {
    setEditing(-1);
    setLabel('');
    setPrice('');
    setDescription('');
    setAllergens([]);
  };

  const toggleAllergen = (slug: string) =>
    setAllergens((current) => (current.includes(slug) ? current.filter((s) => s !== slug) : [...current, slug]));

  const save = async () => {
    const fields = { label: label.trim(), price: price.trim(), description: description.trim(), allergens };
    const ok = await change((revision) =>
      editing === -1 || editing === null
        ? api.addItem(revision, section.id, fields)
        : api.updateItem(revision, section.id, editing, fields),
    );
    if (ok) setEditing(null);
  };

  const remove = (index: number, item: Item) =>
    Alert.alert(`Remove "${item.label}"?`, 'You can undo this from Home.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => change((revision) => api.removeItem(revision, section.id, index)),
      },
    ]);

  const setPhoto = async (fromCamera: boolean) => {
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permission needed', 'Allow Qrable to use your photos in Settings to add a photo.');
      return;
    }

    const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.8, allowsEditing: true };
    const picked = fromCamera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    if (picked.canceled || !picked.assets[0]) return;

    setUploading(true);
    try {
      const asset = picked.assets[0];
      const photo = await api.upload(asset.uri, asset.mimeType ?? 'image/jpeg');
      await change((revision) => api.updateSection(revision, section.id, { image_id: photo.id }));
    } catch (error) {
      Alert.alert('Photo not added', (error as Error).message);
    } finally {
      setUploading(false);
    }
  };

  const choosePhoto = () =>
    Alert.alert('Section photo', undefined, [
      { text: 'Take a photo', onPress: () => setPhoto(true) },
      { text: 'Choose from library', onPress: () => setPhoto(false) },
      ...(section.image_id
        ? [
            {
              text: 'Remove photo',
              style: 'destructive' as const,
              onPress: () => change((revision) => api.updateSection(revision, section.id, { image_id: 0 })),
            },
          ]
        : []),
      { text: 'Cancel', style: 'cancel' as const },
    ]);

  const removeSection = () =>
    Alert.alert(`Remove "${section.title}"?`, 'Its items go too. You can undo this from Home.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          if (await change((revision) => api.removeSection(revision, section.id))) router.back();
        },
      },
    ]);

  const form = (
    <View style={styles.form}>
      <TextInput style={styles.input} placeholder="Name" value={label} onChangeText={setLabel} autoFocus />
      <TextInput
        style={styles.input}
        placeholder="Price, e.g. 6.50 (empty for none)"
        value={price}
        onChangeText={setPrice}
        keyboardType="decimal-pad"
      />
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Description (optional)"
        value={description}
        onChangeText={setDescription}
        multiline
      />
      {allergenList.length > 0 ? (
        <>
          <Text style={styles.allergenTitle}>Allergens - please check them, you are responsible for them</Text>
          <View style={styles.chips}>
            {allergenList.map((allergen) => {
              const on = allergens.includes(allergen.slug);
              return (
                <Pressable
                  key={allergen.slug}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  onPress={() => toggleAllergen(allergen.slug)}
                  style={[styles.chip, on && { backgroundColor: allergen.colour || colours.blue, borderColor: allergen.colour || colours.blue }]}
                >
                  <Text style={[styles.chipText, on && styles.chipTextOn]}>{allergen.label}</Text>
                </Pressable>
              );
            })}
          </View>
        </>
      ) : null}
      <View style={styles.formButtons}>
        <View style={styles.flex}>
          <Button title="Cancel" kind="secondary" onPress={() => setEditing(null)} />
        </View>
        <View style={styles.flex}>
          <Button title="Save" onPress={save} disabled={!label.trim()} />
        </View>
      </View>
    </View>
  );

  return (
    <>
      <Stack.Screen options={{ title: section.title }} />
      <FlatList
        data={section.items}
        keyExtractor={(_, index) => String(index)}
        contentContainerStyle={styles.body}
        renderItem={({ item, index }) => {
          if (!isItem(item)) return <Text style={styles.image}>Photo</Text>;
          if (editing === index) return form;

          return (
            <Pressable style={styles.item} onPress={() => startEdit(index, item)} onLongPress={() => remove(index, item)}>
              <View style={styles.flex}>
                <Text style={styles.label}>{item.label}</Text>
                {item.description ? <Text style={styles.description}>{item.description}</Text> : null}
                {item.allergens.length > 0 ? (
                  <Text style={styles.allergenLine}>
                    Allergens: {item.allergens.map((slug) => allergenList.find((a) => a.slug === slug)?.label ?? slug).join(', ')}
                  </Text>
                ) : null}
              </View>
              <Text style={styles.price}>{item.price ?? ''}</Text>
            </Pressable>
          );
        }}
        ListHeaderComponent={
          <View style={styles.header}>
            {section.image_url ? <Image source={{ uri: section.image_url }} style={styles.photo} /> : null}
            <Button
              title={section.image_id ? 'Change photo' : 'Add a photo'}
              kind="secondary"
              onPress={choosePhoto}
              busy={uploading}
            />
            <Text style={styles.hint}>Tap an item to change it, hold to remove it.</Text>
          </View>
        }
        ListFooterComponent={
          <View style={styles.footer}>
            {editing === -1 ? form : <Button title="Add item" onPress={startNew} />}
            <Button title="Remove section" kind="danger" onPress={removeSection} />
          </View>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.sm },
  hint: { color: colours.muted, marginBottom: space.xs },
  header: { gap: space.sm },
  photo: { width: '100%', aspectRatio: 16 / 9, borderRadius: 12, backgroundColor: colours.line },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colours.surface,
    borderRadius: 12,
    padding: space.md,
    borderWidth: 1,
    borderColor: colours.line,
  },
  flex: { flex: 1 },
  label: { fontSize: 16, fontWeight: '600', color: colours.ink },
  description: { color: colours.muted, marginTop: 2 },
  price: { fontSize: 16, fontWeight: '700', color: colours.ink },
  image: { color: colours.muted, padding: space.sm },
  form: {
    backgroundColor: colours.blueSoft,
    borderRadius: 12,
    padding: space.md,
    gap: space.sm,
  },
  formButtons: { flexDirection: 'row', gap: space.sm },
  input: {
    backgroundColor: colours.surface,
    borderWidth: 1,
    borderColor: colours.line,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
  },
  multiline: { minHeight: 70, textAlignVertical: 'top' },
  allergenTitle: { color: colours.ink, fontWeight: '600', marginTop: space.xs },
  allergenLine: { color: colours.muted, fontSize: 12, marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  chip: {
    borderWidth: 1,
    borderColor: colours.line,
    backgroundColor: colours.surface,
    borderRadius: 999,
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  chipText: { color: colours.ink, fontSize: 13 },
  chipTextOn: { color: '#fff', fontWeight: '600' },
  footer: { gap: space.sm, marginTop: space.md },
  gone: { padding: space.lg, color: colours.muted },
});
