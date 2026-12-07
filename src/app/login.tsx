import { Redirect } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@/state/auth';
import { Button } from '@/ui/Button';
import { colours, space } from '@/ui/theme';

export default function Login() {
  const { status, signIn, signInWithCode } = useAuth();
  const [mode, setMode] = useState<'password' | 'code'>('password');
  const [code, setCode] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (status === 'signedIn') return <Redirect href="/" />;

  const submit = async () => {
    setBusy(true);
    setError('');
    try {
      if (mode === 'code') {
        await signInWithCode(code);
      } else {
        await signIn(username.trim(), password);
      }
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
          {mode === 'password' ? (
            <>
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
            </>
          ) : (
            <>
              <Text style={styles.label}>Pairing code</Text>
              <TextInput
                style={[styles.input, styles.code]}
                autoCapitalize="characters"
                autoCorrect={false}
                placeholder="K7QM-29XD"
                value={code}
                onChangeText={setCode}
                onSubmitEditing={submit}
              />
              <Text style={styles.help}>
                On the Qrable website, open Profile → Phone app → Make a pairing code.
              </Text>
            </>
          )}
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Button
            title="Sign in"
            onPress={submit}
            busy={busy}
            disabled={mode === 'code' ? code.replace(/[^a-z0-9]/gi, '').length !== 8 : !username || !password}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => {
              setMode(mode === 'code' ? 'password' : 'code');
              setError('');
            }}
            style={styles.switch}
          >
            <Text style={styles.switchText}>
              {mode === 'code' ? 'Use username and password' : 'Use a pairing code instead'}
            </Text>
          </Pressable>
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
  code: { fontSize: 22, letterSpacing: 4, textAlign: 'center', fontWeight: '700' },
  help: { color: colours.muted, marginBottom: space.sm },
  switch: { alignItems: 'center', paddingTop: space.sm },
  switchText: { color: colours.blue, fontWeight: '600' },
});
