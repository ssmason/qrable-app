import { Redirect } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/state/auth';
import { Button } from '@/ui/Button';
import { colours, space } from '@/ui/theme';

export default function Login() {
  const { status, signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (status === 'signedIn') return <Redirect href="/" />;

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      await signIn(username.trim(), password);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.body}>
        <Text style={styles.brand}>Qrable</Text>
        <Text style={styles.lead}>Sign in to manage your price list.</Text>

        <View style={styles.card}>
          <Text style={styles.label}>Username or email</Text>
          <TextInput
            style={styles.input}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="username"
            textContentType="username"
            value={username}
            onChangeText={setUsername}
          />
          <Text style={styles.label}>Password</Text>
          <TextInput
            style={styles.input}
            secureTextEntry
            autoComplete="password"
            textContentType="password"
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={submit}
          />
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button title="Sign in" onPress={submit} busy={busy} disabled={!username || !password} />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colours.blue },
  body: { flex: 1, justifyContent: 'center', padding: space.lg },
  brand: { color: '#fff', fontSize: 36, fontWeight: '800', textAlign: 'center' },
  lead: { color: '#fff', opacity: 0.9, textAlign: 'center', marginBottom: space.lg, marginTop: space.xs },
  card: { backgroundColor: colours.surface, borderRadius: 16, padding: space.lg, gap: space.sm },
  label: { color: colours.ink, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderColor: colours.line,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: space.sm,
    color: colours.ink,
  },
  error: { color: colours.red, marginBottom: space.sm },
});
