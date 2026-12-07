import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Linking, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { api } from '@/api/client';
import type { Qr } from '@/api/types';
import { Button } from '@/ui/Button';
import { colours, space } from '@/ui/theme';

export default function Print() {
  const [qr, setQr] = useState<Qr | null>(null);
  const [loading, setLoading] = useState(false);
  const [opening, setOpening] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setQr(await api.qr());
    } catch (error) {
      Alert.alert('Could not load your QR code', (error as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const openPdf = async (key: string, paper: 'a4' | 'a3', heading = '') => {
    setOpening(key);
    try {
      const { url } = await api.pdfLink(paper, heading);
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Could not open the PDF', (error as Error).message);
    } finally {
      setOpening('');
    }
  };

  const headings = Object.entries(qr?.headings ?? {});

  return (
    <ScrollView contentContainerStyle={styles.body} refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
      <View style={styles.card}>
        <Text style={styles.title}>Your QR code</Text>
        <View style={styles.code}>{qr?.svg ? <SvgXml xml={qr.svg} width="100%" height="100%" /> : null}</View>
        <Text style={styles.opens} numberOfLines={2}>
          {qr ? `Opens ${qr.opens}` : ' '}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.title}>Price list PDF</Text>
        <Text style={styles.lead}>Opens in your browser, ready to print or share.</Text>
        <Button title="Whole list (A4)" onPress={() => openPdf('a4', 'a4')} busy={opening === 'a4'} />
        <Button title="Whole list (A3)" kind="secondary" onPress={() => openPdf('a3', 'a3')} busy={opening === 'a3'} />
        {headings.map(([id, title]) => (
          <Button key={id} title={`${title} only (A4)`} kind="secondary" onPress={() => openPdf(id, 'a4', id)} busy={opening === id} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.md },
  card: {
    backgroundColor: colours.surface,
    borderRadius: 16,
    padding: space.lg,
    gap: space.sm,
    borderWidth: 1,
    borderColor: colours.line,
  },
  title: { fontSize: 18, fontWeight: '700', color: colours.ink },
  lead: { color: colours.muted, marginBottom: space.xs },
  code: { width: '70%', aspectRatio: 1, alignSelf: 'center', marginVertical: space.md },
  opens: { color: colours.muted, textAlign: 'center' },
});
