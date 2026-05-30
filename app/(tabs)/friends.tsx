import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Input, Subtitle, Title, useTheme } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { fetchFollowingIds, follow, searchUsers, unfollow } from '@/lib/follows';
import type { User } from '@/lib/types';

// Find friends by username and follow them. Contact import (CLAUDE.md mobile
// pattern) is an explicit-action follow-up — stubbed below for Mo to wire.
export default function FriendsScreen() {
  const t = useTheme();
  const { session } = useAuth();
  const userId = session?.user.id;

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<User[]>([]);
  const [following, setFollowing] = useState<Set<string>>(new Set());

  const loadFollowing = useCallback(async () => {
    if (!userId) return;
    try {
      setFollowing(await fetchFollowingIds(userId));
    } catch (e) {
      console.warn('[friends] following load failed', e);
    }
  }, [userId]);

  useEffect(() => {
    loadFollowing();
  }, [loadFollowing]);

  // Debounced search.
  useEffect(() => {
    if (!userId) return;
    const handle = setTimeout(async () => {
      try {
        setResults(query.trim() ? await searchUsers(query, userId) : []);
      } catch (e) {
        console.warn('[friends] search failed', e);
      }
    }, 250);
    return () => clearTimeout(handle);
  }, [query, userId]);

  async function toggle(target: User) {
    if (!userId) return;
    const isFollowing = following.has(target.id);
    // Optimistic.
    setFollowing((prev) => {
      const next = new Set(prev);
      isFollowing ? next.delete(target.id) : next.add(target.id);
      return next;
    });
    try {
      isFollowing ? await unfollow(userId, target.id) : await follow(userId, target.id);
    } catch (e) {
      console.warn('[friends] toggle failed', e);
      loadFollowing();
    }
  }

  return (
    <FlatList
      style={{ backgroundColor: t.background }}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      data={results}
      keyExtractor={(u) => u.id}
      ListHeaderComponent={
        <View style={{ gap: 12 }}>
          <Title>Find friends</Title>
          <Input
            value={query}
            onChangeText={setQuery}
            placeholder="Search username"
            autoCapitalize="none"
            autoCorrect={false}
          />
          {/* TODO(Mo): contacts import — expo-contacts, explicit user action only. */}
          {!query.trim() ? (
            <Subtitle>Search by username to follow your friends.</Subtitle>
          ) : null}
        </View>
      }
      renderItem={({ item }) => {
        const isFollowing = following.has(item.id);
        return (
          <View style={[styles.row, { borderColor: t.border }]}>
            <Pressable style={{ flex: 1 }}>
              <Text style={[styles.username, { color: t.text }]}>@{item.username}</Text>
            </Pressable>
            <Button
              label={isFollowing ? 'Following' : 'Follow'}
              variant={isFollowing ? 'next' : 'primary'}
              onPress={() => toggle(item)}
              style={{ height: 40, paddingHorizontal: 16 }}
            />
          </View>
        );
      }}
    />
  );
}

const styles = StyleSheet.create({
  list: { padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 8 },
  username: { fontSize: 17, fontWeight: '600' },
});
