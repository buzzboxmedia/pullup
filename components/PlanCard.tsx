import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/components/ui';
import { Brand } from '@/constants/Colors';
import type { FeedPlan, ResponseType } from '@/lib/types';

function whenLabel(happensAt: string | null) {
  if (!happensAt) return 'whenever';
  const d = new Date(happensAt);
  return d.toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function PlanCard({
  plan,
  onRespond,
}: {
  plan: FeedPlan;
  onRespond: (type: ResponseType) => void;
}) {
  const t = useTheme();

  return (
    <Link href={`/plans/${plan.id}`} asChild>
      <Pressable
        style={[styles.card, { backgroundColor: t.card, borderColor: t.border }]}>
        <Text style={[styles.creator, { color: t.muted }]}>@{plan.creator?.username ?? 'someone'}</Text>
        <Text style={[styles.title, { color: t.text }]}>{plan.title}</Text>

        <View style={styles.meta}>
          {plan.location_text ? (
            <Text style={[styles.metaText, { color: t.muted }]}>{plan.location_text}</Text>
          ) : null}
          <Text style={[styles.metaText, { color: t.muted }]}>{whenLabel(plan.happens_at)}</Text>
        </View>

        <View style={styles.buttons}>
          <Pressable
            onPress={() => onRespond('down')}
            style={[
              styles.respond,
              {
                backgroundColor: plan.my_response === 'down' ? Brand.down : 'transparent',
                borderColor: Brand.down,
              },
            ]}>
            <Text
              style={[styles.respondText, { color: plan.my_response === 'down' ? '#fff' : Brand.down }]}>
              I&apos;m Down{plan.down_count ? ` · ${plan.down_count}` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => onRespond('next_time')}
            style={[
              styles.respond,
              {
                backgroundColor: plan.my_response === 'next_time' ? Brand.nextTime : 'transparent',
                borderColor: Brand.nextTime,
              },
            ]}>
            <Text
              style={[
                styles.respondText,
                { color: plan.my_response === 'next_time' ? '#fff' : Brand.nextTime },
              ]}>
              Next Time{plan.next_time_count ? ` · ${plan.next_time_count}` : ''}
            </Text>
          </Pressable>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, padding: 16, gap: 8 },
  creator: { fontSize: 13, fontWeight: '600' },
  title: { fontSize: 20, fontWeight: '800' },
  meta: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  metaText: { fontSize: 14 },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 8 },
  respond: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  respondText: { fontSize: 15, fontWeight: '700' },
});
