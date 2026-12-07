import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useAuth } from '@/state/auth';
import { colours } from './theme';

/** Shows its children only when signed in; otherwise goes to the sign-in screen. */
export function SignedInOnly({ children }: { children: ReactNode }) {
  const { status } = useAuth();

  if (status === 'loading') {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colours.background }}>
        <ActivityIndicator color={colours.blue} />
      </View>
    );
  }

  return status === 'signedIn' ? <>{children}</> : <Redirect href="/login" />;
}
