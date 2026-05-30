import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform } from 'react-native';

import { Button, Input, Screen, Subtitle, Title } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/lib/supabase';

// Step 3 of auth: pick a username. Creates the public.users row that the rest
// of the app keys off. Once refreshProfile() finds it, the root layout routes
// into the app automatically.
export default function UsernameScreen() {
  const { session, refreshProfile } = useAuth();
  const [username, setUsername] = useState('');
  const [saving, setSaving] = useState(false);

  async function save() {
    const clean = username.trim().toLowerCase().replace(/[^a-z0-9_]/g, '');
    if (clean.length < 3) {
      Alert.alert('Hmm', 'Usernames are at least 3 characters (letters, numbers, underscores).');
      return;
    }
    if (!session?.user.id) return;

    setSaving(true);
    const { error } = await supabase.from('users').insert({
      id: session.user.id,
      phone: session.user.phone ?? null,
      username: clean,
    });
    setSaving(false);

    if (error) {
      // 23505 = unique_violation (username taken).
      const taken = error.code === '23505';
      Alert.alert(taken ? 'Username taken' : 'Could not save', taken ? 'Try another one.' : error.message);
      return;
    }
    await refreshProfile();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={{ justifyContent: 'center' }}>
        <Title>Pick a username</Title>
        <Subtitle>This is how friends find you on Pull Up.</Subtitle>
        <Input
          value={username}
          onChangeText={setUsername}
          placeholder="username"
          autoCapitalize="none"
          autoCorrect={false}
          maxLength={20}
          autoFocus
        />
        <Button label="Let&apos;s go" onPress={save} loading={saving} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
