// Database row types — mirror supabase/migrations/0001_init.sql.
// Keep these in sync with the schema (or generate with `supabase gen types`).

export type ResponseType = 'down' | 'next_time';

export interface User {
  id: string;
  phone: string | null;
  username: string;
  avatar_url: string | null;
  created_at: string;
}

export interface Plan {
  id: string;
  creator_id: string;
  title: string;
  location_text: string | null;
  happens_at: string | null;
  created_at: string;
}

export interface Response {
  id: string;
  plan_id: string;
  user_id: string;
  type: ResponseType;
  created_at: string;
}

export interface Follow {
  follower_id: string;
  following_id: string;
  created_at: string;
}

// Convenience shape for the feed: a plan joined with its creator and response counts.
export interface FeedPlan extends Plan {
  creator: Pick<User, 'id' | 'username' | 'avatar_url'>;
  down_count: number;
  next_time_count: number;
  my_response: ResponseType | null;
}
