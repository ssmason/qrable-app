import { Link, router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';

import { api } from '@/api/client';
import type { TicketSummary } from '@/api/types';
import { Button } from '@/ui/Button';
import { SignedInOnly } from '@/ui/SignedInOnly';
import { colours, space } from '@/ui/theme';

export default function SupportScreen() {
  return (
    <SignedInOnly>
      <Support />
    </SignedInOnly>
  );
}

function Support() {
  const [tickets, setTickets] = useState<TicketSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setTickets((await api.tickets()).tickets);
    } catch (error) {
      Alert.alert('Could not load your tickets', (error as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const send = async () => {
    setSending(true);
    try {
      const ticket = await api.openTicket(subject.trim(), message.trim());
      setSubject('');
      setMessage('');
      router.push({ pathname: '/support/[id]', params: { id: String(ticket.id) } });
    } catch (error) {
      Alert.alert('Not sent', (error as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <FlatList
      data={tickets}
      keyExtractor={(ticket) => String(ticket.id)}
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
      ListHeaderComponent={
        <View style={styles.card}>
          <Text style={styles.title}>Ask us anything</Text>
          <TextInput style={styles.input} placeholder="Subject" value={subject} onChangeText={setSubject} />
          <TextInput
            style={[styles.input, styles.multiline]}
            placeholder="Your message"
            value={message}
            onChangeText={setMessage}
            multiline
          />
          <Button title="Send" onPress={send} busy={sending} disabled={!subject.trim() || !message.trim()} />
        </View>
      }
      renderItem={({ item: ticket }) => (
        <Link href={{ pathname: '/support/[id]', params: { id: String(ticket.id) } }} asChild>
          <Pressable style={styles.row}>
            <View style={styles.flex}>
              <Text style={styles.subject}>{ticket.subject}</Text>
              <Text style={styles.meta}>
                {ticket.status_label} · {new Date(ticket.updated * 1000).toLocaleDateString()}
              </Text>
            </View>
            {ticket.unread ? <Text style={styles.badge}>New reply</Text> : null}
          </Pressable>
        </Link>
      )}
    />
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.sm },
  card: {
    backgroundColor: colours.surface,
    borderRadius: 16,
    padding: space.md,
    gap: space.sm,
    borderWidth: 1,
    borderColor: colours.line,
    marginBottom: space.md,
  },
  title: { fontSize: 18, fontWeight: '700', color: colours.ink },
  input: { borderWidth: 1, borderColor: colours.line, borderRadius: 10, padding: 12, fontSize: 16 },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: colours.surface,
    borderRadius: 12,
    padding: space.md,
    borderWidth: 1,
    borderColor: colours.line,
  },
  flex: { flex: 1 },
  subject: { fontSize: 16, fontWeight: '600', color: colours.ink },
  meta: { color: colours.muted, marginTop: 2 },
  badge: {
    color: '#fff',
    backgroundColor: colours.blue,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: 'hidden',
    fontSize: 12,
    fontWeight: '700',
  },
});
