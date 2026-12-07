import { Stack, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

import { api } from '@/api/client';
import type { Ticket } from '@/api/types';
import { Button } from '@/ui/Button';
import { SignedInOnly } from '@/ui/SignedInOnly';
import { colours, space } from '@/ui/theme';

export default function TicketScreen() {
  return (
    <SignedInOnly>
      <Thread />
    </SignedInOnly>
  );
}

function Thread() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setTicket(await api.ticket(Number(id)));
    } catch (error) {
      Alert.alert('Could not load this ticket', (error as Error).message);
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const run = async (action: () => Promise<Ticket>) => {
    setBusy(true);
    try {
      setTicket(await action());
      setMessage('');
    } catch (error) {
      Alert.alert('Not sent', (error as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Stack.Screen options={{ title: ticket?.subject ?? 'Support' }} />
      <FlatList
        data={ticket?.messages ?? []}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.body}
        ListHeaderComponent={ticket ? <Text style={styles.status}>{ticket.status_label}</Text> : undefined}
        renderItem={({ item }) => (
          <View style={[styles.bubble, item.from === 'you' ? styles.mine : styles.theirs]}>
            <Text style={[styles.text, item.from === 'you' && styles.mineText]}>{item.text}</Text>
            <Text style={[styles.time, item.from === 'you' && styles.mineText]}>
              {item.from === 'you' ? 'You' : 'Qrable support'} · {new Date(item.time * 1000).toLocaleString()}
            </Text>
          </View>
        )}
        ListFooterComponent={
          ticket ? (
            <View style={styles.reply}>
              <TextInput
                style={styles.input}
                placeholder={ticket.status === 'closed' ? 'Write to reopen this ticket' : 'Write a reply'}
                value={message}
                onChangeText={setMessage}
                multiline
              />
              <Button
                title="Send"
                onPress={() => run(() => api.replyTicket(ticket.id, message.trim()))}
                busy={busy}
                disabled={!message.trim()}
              />
              {ticket.status !== 'closed' ? (
                <Button title="Close ticket" kind="secondary" onPress={() => run(() => api.closeTicket(ticket.id))} />
              ) : null}
            </View>
          ) : undefined
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  body: { padding: space.md, gap: space.sm },
  status: { color: colours.muted, textAlign: 'center', marginBottom: space.sm },
  bubble: { borderRadius: 14, padding: space.md, maxWidth: '85%' },
  mine: { alignSelf: 'flex-end', backgroundColor: colours.blue },
  theirs: { alignSelf: 'flex-start', backgroundColor: colours.surface, borderWidth: 1, borderColor: colours.line },
  text: { color: colours.ink, fontSize: 15 },
  mineText: { color: '#fff' },
  time: { color: colours.muted, fontSize: 11, marginTop: space.xs },
  reply: { gap: space.sm, marginTop: space.md },
  input: {
    backgroundColor: colours.surface,
    borderWidth: 1,
    borderColor: colours.line,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    minHeight: 70,
    textAlignVertical: 'top',
  },
});
