import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colours, space } from './theme';

type Props = {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'danger';
  busy?: boolean;
  disabled?: boolean;
};

export function Button({ title, onPress, kind = 'primary', busy = false, disabled = false }: Props) {
  const primary = kind === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        styles.button,
        primary ? styles.primary : styles.secondary,
        (pressed || disabled) && styles.dim,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={primary ? '#fff' : colours.blue} />
      ) : (
        <Text style={[styles.text, primary ? styles.primaryText : kind === 'danger' ? styles.dangerText : styles.secondaryText]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { borderRadius: 10, paddingVertical: 14, paddingHorizontal: space.md, alignItems: 'center' },
  primary: { backgroundColor: colours.blue },
  secondary: { backgroundColor: colours.surface, borderWidth: 1, borderColor: colours.line },
  dim: { opacity: 0.6 },
  text: { fontSize: 16, fontWeight: '600' },
  primaryText: { color: '#fff' },
  secondaryText: { color: colours.blue },
  dangerText: { color: colours.red },
});
