import * as Haptics from 'expo-haptics';
import { useCallback, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { ActivityIndicator, FlatList, RefreshControl, StyleSheet, View } from 'react-native';

import { PlanCard } from '@/components/PlanCard';
import { Subtitle, Title, useTheme } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { ensurePushPermission } from '@/lib/notifications';
import { fetchFeed, respondToPlan } from '@/lib/plans';
import type { FeedPlan, ResponseType } from '@/lib/types';

export default function FeedScreen() {
  const t = useTheme();
  const { session } = useAuth();
  const userId = session?.user.id;

  const [plans, setPlans] = useState<FeedPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      setPlans(await fetchFeed(userId));
    } catch (e) {
      console.warn('[feed] load failed', e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [userId]);

  // Refresh whenever the tab gains focus (e.g. after creating a plan).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  async function onRespond(plan: FeedPlan, type: ResponseType) {
    if (!userId) return;

    // Mobile pattern: medium haptic on "I'm Down".
    if (type === 'down') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      // Ask for push permission AFTER the first "I'm Down", not on app open.
      ensurePushPermission();
    }

    // Optimistic update.
    setPlans((prev) =>
      prev.map((p) => {
        if (p.id !== plan.id) return p;
        const was = p.my_response;
        const down_count = p.down_count + (type === 'down' ? 1 : 0) - (was === 'down' ? 1 : 0);
        const next_time_count =
          p.next_time_count + (type === 'next_time' ? 1 : 0) - (was === 'next_time' ? 1 : 0);
        return { ...p, my_response: type, down_count, next_time_count };
      })
    );

    try {
      await respondToPlan(plan.id, userId, type);
    } catch (e) {
      console.warn('[feed] respond failed', e);
      load(); // re-sync on error
    }
  }

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: t.background }]}>
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: t.background }}
      contentContainerStyle={styles.list}
      data={plans}
      keyExtractor={(p) => p.id}
      renderItem={({ item }) => <PlanCard plan={item} onRespond={(type) => onRespond(item, type)} />}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            load();
          }}
        />
      }
      ListEmptyComponent={
        <View style={styles.empty}>
          <Title>It&apos;s quiet in here</Title>
          <Subtitle>Follow some friends, or post the first plan. Tap the New Plan tab.</Subtitle>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, gap: 14, flexGrow: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 24 },
});
