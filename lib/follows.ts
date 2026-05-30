// Data helpers for the follow graph + friend search.
import { supabase } from './supabase';
import type { User } from './types';

/** Search users by username prefix. Excludes yourself. */
export async function searchUsers(query: string, myUserId: string): Promise<User[]> {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .ilike('username', `${q}%`)
    .neq('id', myUserId)
    .limit(25);
  if (error) throw error;
  return (data ?? []) as User[];
}

/** Ids the current user follows. */
export async function fetchFollowingIds(myUserId: string): Promise<Set<string>> {
  const { data, error } = await supabase
    .from('follows')
    .select('following_id')
    .eq('follower_id', myUserId);
  if (error) throw error;
  return new Set((data ?? []).map((r: any) => r.following_id));
}

export async function follow(myUserId: string, targetId: string) {
  const { error } = await supabase
    .from('follows')
    .insert({ follower_id: myUserId, following_id: targetId });
  if (error && error.code !== '23505') throw error; // ignore "already following"
}

export async function unfollow(myUserId: string, targetId: string) {
  const { error } = await supabase
    .from('follows')
    .delete()
    .eq('follower_id', myUserId)
    .eq('following_id', targetId);
  if (error) throw error;
}
