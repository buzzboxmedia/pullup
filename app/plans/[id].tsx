import * as Haptics from 'expo-haptics';
import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Subtitle, Title, useTheme } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { ensurePushPermission } from '@/lib/notifications';
import { fetchPlan, respondToPlan } from '@/lib/plans';
import type { FeedPlan, ResponseType } from '@/lib/types';

export default function PlanDetailScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { session } = useAuth();
  const userId = session?.user.id;

  const [plan, setPlan] = useState<FeedPlan | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    try {
      setPlan(await fetchPlan(id));
    } catch (e) {
      console.warn('[plan] load failed', e);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  async function respond(type: ResponseType) {
    if (!userId || !plan) return;
    if (type === 'down') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      ensurePushPermission();
    }
    try {
      await respondToPlan(plan.id, userId, type);
      setPlan({ ...plan, my_response: type });
    } catch (e) {
      console.warn('[plan] respond failed', e);
    }
  }

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: t.background }]}>
        <ActivityIndicator />
      </View>
    );
  }

  if (!plan) {
    return (
      <View style={[styles.center, { backgroundColor: t.background }]}>
        <Subtitle>This plan is gone.</Subtitle>
      </View>
    );
  }

  return (
    <ScrollView style={{ backgroundColor: t.background }} contentContainerStyle={styles.body}>
      <Text style={[styles.creator, { color: t.muted }]}>@{plan.creator?.username ?? 'someone'}</Text>
      <Title>{plan.title}</Title>
      {plan.location_text ? <Subtitle>{plan.location_text}</Subtitle> : null}
      {plan.happens_at ? (
        <Subtitle>
          {new Date(plan.happens_at).toLocaleString(undefined, {
            weekday: 'long',
            month: 'long',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
          })}
        </Subtitle>
      ) : null}

      <View style={styles.counts}>
        <Text style={[styles.count, { color: t.text }]}>{plan.down_count} down</Text>
        <Text style={[styles.count, { color: t.muted }]}>{plan.next_time_count} next time</Text>
      </View>

      <View style={styles.buttons}>
        <Button
          label="I&apos;m Down"
          variant="down"
          onPress={() => respond('down')}
          style={{ flex: 1, opacity: plan.my_response === 'down' ? 1 : 0.9 }}
        />
        <Button
          label="Next Time"
          variant="next"
          onPress={() => respond('next_time')}
          style={{ flex: 1, opacity: plan.my_response === 'next_time' ? 1 : 0.9 }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  body: { padding: 20, gap: 10 },
  creator: { fontSize: 14, fontWeight: '600' },
  counts: { flexDirection: 'row', gap: 16, marginTop: 12 },
  count: { fontSize: 16, fontWeight: '700' },
  buttons: { flexDirection: 'row', gap: 12, marginTop: 20 },
});
