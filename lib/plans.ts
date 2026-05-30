// Data helpers for plans + responses. Thin wrappers over Supabase queries.
// RLS (see migration) handles the friends-only visibility — these don't filter.
import { supabase } from './supabase';
import type { FeedPlan, Plan, ResponseType } from './types';

/**
 * Load the feed: plans visible to the current user (own + followed creators),
 * newest first, with creator info, response counts, and my own response.
 */
export async function fetchFeed(myUserId: string): Promise<FeedPlan[]> {
  const { data, error } = await supabase
    .from('plans')
    .select(
      `id, creator_id, title, location_text, happens_at, created_at,
       creator:users!plans_creator_id_fkey ( id, username, avatar_url ),
       responses ( user_id, type )`
    )
    .order('created_at', { ascending: false });

  if (error) throw error;

  return (data ?? []).map((row: any) => {
    const responses: { user_id: string; type: ResponseType }[] = row.responses ?? [];
    return {
      id: row.id,
      creator_id: row.creator_id,
      title: row.title,
      location_text: row.location_text,
      happens_at: row.happens_at,
      created_at: row.created_at,
      creator: row.creator,
      down_count: responses.filter((r) => r.type === 'down').length,
      next_time_count: responses.filter((r) => r.type === 'next_time').length,
      my_response: responses.find((r) => r.user_id === myUserId)?.type ?? null,
    } as FeedPlan;
  });
}

export async function fetchPlan(planId: string): Promise<FeedPlan | null> {
  const { data, error } = await supabase
    .from('plans')
    .select(
      `id, creator_id, title, location_text, happens_at, created_at,
       creator:users!plans_creator_id_fkey ( id, username, avatar_url ),
       responses ( user_id, type )`
    )
    .eq('id', planId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row: any = data;
  const responses: { user_id: string; type: ResponseType }[] = row.responses ?? [];
  return {
    ...row,
    down_count: responses.filter((r) => r.type === 'down').length,
    next_time_count: responses.filter((r) => r.type === 'next_time').length,
    my_response: null, // caller fills this with their own id if needed
  } as FeedPlan;
}

export async function createPlan(input: {
  creator_id: string;
  title: string;
  location_text?: string | null;
  happens_at?: string | null;
}): Promise<Plan> {
  const { data, error } = await supabase.from('plans').insert(input).select().single();
  if (error) throw error;
  return data as Plan;
}

/**
 * Set (or change) the current user's response to a plan. Upserts on
 * (plan_id, user_id) so tapping again just flips the type.
 */
export async function respondToPlan(planId: string, userId: string, type: ResponseType) {
  const { error } = await supabase
    .from('responses')
    .upsert({ plan_id: planId, user_id: userId, type }, { onConflict: 'plan_id,user_id' });
  if (error) throw error;
}
