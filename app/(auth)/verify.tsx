import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform } from 'react-native';

import { Button, Input, Screen, Subtitle, Title } from '@/components/ui';
import { supabase } from '@/lib/supabase';

// Step 2 of auth: enter the 6-digit OTP. On success Supabase creates the
// auth session. The root layout then routes to username setup (if there's no
// public.users row yet) or into the app.
export default function VerifyScreen() {
  const { phone } = useLocalSearchParams<{ phone: string }>();
  const [code, setCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  async function verify() {
    if (code.length < 6) {
      Alert.alert('Hmm', 'Enter the 6-digit code.');
      return;
    }
    setVerifying(true);
    const { error } = await supabase.auth.verifyOtp({ phone, token: code, type: 'sms' });
    setVerifying(false);
    if (error) {
      Alert.alert('Wrong code', error.message);
      return;
    }
    // Session is set. If a profile already exists the root layout shows tabs;
    // otherwise we send them to pick a username.
    const { data } = await supabase.auth.getUser();
    const userId = data.user?.id;
    if (userId) {
      const { data: profile } = await supabase
        .from('users')
        .select('id')
        .eq('id', userId)
        .maybeSingle();
      if (!profile) {
        router.replace('/(auth)/username');
        return;
      }
    }
    // Root layout will swap to (tabs) once the auth state propagates.
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={{ justifyContent: 'center' }}>
        <Title>Enter your code</Title>
        <Subtitle>Sent to {phone}. It expires in a few minutes.</Subtitle>
        <Input
          value={code}
          onChangeText={setCode}
          placeholder="123456"
          keyboardType="number-pad"
          autoComplete="sms-otp"
          textContentType="oneTimeCode"
          maxLength={6}
          autoFocus
        />
        <Button label="Verify" onPress={verify} loading={verifying} />
        <Button label="Use a different number" variant="ghost" onPress={() => router.back()} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
