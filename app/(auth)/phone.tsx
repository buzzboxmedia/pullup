import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform } from 'react-native';

import { Button, Input, Screen, Subtitle, Title } from '@/components/ui';
import { supabase } from '@/lib/supabase';

// Step 1 of auth: enter phone number, Supabase sends an OTP via SMS.
// NOTE: phone auth must be enabled in the Supabase dashboard with an SMS
// provider (Twilio, etc). See README → "Supabase setup".
export default function PhoneScreen() {
  const [phone, setPhone] = useState('');
  const [sending, setSending] = useState(false);

  // Naive E.164 normalization for US numbers. Replace with libphonenumber later.
  function toE164(raw: string) {
    const digits = raw.replace(/[^\d]/g, '');
    if (raw.trim().startsWith('+')) return '+' + digits;
    if (digits.length === 10) return '+1' + digits;
    return '+' + digits;
  }

  async function sendCode() {
    const e164 = toE164(phone);
    if (e164.replace(/[^\d]/g, '').length < 10) {
      Alert.alert('Hmm', 'Enter a valid phone number.');
      return;
    }
    setSending(true);
    const { error } = await supabase.auth.signInWithOtp({ phone: e164 });
    setSending(false);
    if (error) {
      Alert.alert('Could not send code', error.message);
      return;
    }
    router.push({ pathname: '/(auth)/verify', params: { phone: e164 } });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen style={{ justifyContent: 'center' }}>
        <Title>What&apos;s your number?</Title>
        <Subtitle>We&apos;ll text you a code to log in. No passwords.</Subtitle>
        <Input
          value={phone}
          onChangeText={setPhone}
          placeholder="(555) 123-4567"
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          autoFocus
        />
        <Button label="Send code" onPress={sendCode} loading={sending} />
      </Screen>
    </KeyboardAvoidingView>
  );
}
