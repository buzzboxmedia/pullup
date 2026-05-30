import { Alert } from 'react-native';

import { Button, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';

export default function ProfileScreen() {
  const { profile, signOut } = useAuth();

  function confirmDelete() {
    // Apple requires an in-app account deletion path (since 2022).
    // TODO(Reid): wire a Supabase Edge Function that deletes the auth user +
    // cascades public.users (FKs already ON DELETE CASCADE). For now, stub.
    Alert.alert(
      'Delete account',
      'This permanently deletes your account and all your plans. This can&apos;t be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () =>
            Alert.alert('Coming soon', 'Account deletion isn&apos;t wired up yet (Phase 2).'),
        },
      ]
    );
  }

  return (
    <Screen style={{ justifyContent: 'flex-start', paddingTop: 32 }}>
      <Title>@{profile?.username ?? 'you'}</Title>
      <Subtitle>This is your Pull Up profile. More coming soon.</Subtitle>

      <Button label="Sign out" variant="next" onPress={signOut} style={{ marginTop: 24 }} />
      <Button label="Delete account" variant="ghost" onPress={confirmDelete} />
    </Screen>
  );
}
