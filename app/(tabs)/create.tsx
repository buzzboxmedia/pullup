import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, Text } from 'react-native';

import { Button, Input, Subtitle, Title, useTheme } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { createPlan } from '@/lib/plans';

// Post a plan: title (required), location (optional), when (optional).
// Location is a convenience text field only — we never background-track (CLAUDE.md).
export default function CreateScreen() {
  const t = useTheme();
  const { session } = useAuth();

  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [when, setWhen] = useState<Date | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [saving, setSaving] = useState(false);

  async function post() {
    if (title.trim().length < 2) {
      Alert.alert('Hmm', 'Give your plan a title.');
      return;
    }
    if (!session?.user.id) return;

    setSaving(true);
    try {
      await createPlan({
        creator_id: session.user.id,
        title: title.trim(),
        location_text: location.trim() || null,
        happens_at: when ? when.toISOString() : null,
      });
      // Reset and jump to the feed.
      setTitle('');
      setLocation('');
      setWhen(null);
      router.replace('/(tabs)');
    } catch (e: any) {
      Alert.alert('Could not post', e?.message ?? 'Try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        contentContainerStyle={{ padding: 20, gap: 16 }}
        style={{ backgroundColor: t.background }}
        keyboardShouldPersistTaps="handled">
        <Title>What&apos;s the plan?</Title>
        <Subtitle>Post it. Friends say I&apos;m Down or Next Time.</Subtitle>

        <Input value={title} onChangeText={setTitle} placeholder="Boba run after school" maxLength={80} />
        <Input value={location} onChangeText={setLocation} placeholder="Where? (optional)" maxLength={80} />

        <Pressable
          onPress={() => setShowPicker(true)}
          style={{
            height: 52,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: t.border,
            backgroundColor: t.card,
            justifyContent: 'center',
            paddingHorizontal: 16,
          }}>
          <Text style={{ color: when ? t.text : t.muted, fontSize: 17 }}>
            {when
              ? when.toLocaleString(undefined, {
                  weekday: 'short',
                  month: 'short',
                  day: 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })
              : 'When? (optional)'}
          </Text>
        </Pressable>

        {showPicker ? (
          <DateTimePicker
            value={when ?? new Date()}
            mode="datetime"
            onChange={(_event, date) => {
              // On Android the picker closes itself; on iOS keep it inline.
              if (Platform.OS !== 'ios') setShowPicker(false);
              if (date) setWhen(date);
            }}
          />
        ) : null}

        <Button label="Post plan" onPress={post} loading={saving} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
