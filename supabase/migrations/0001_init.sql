-- Pull Up — MVP schema
-- Run this in the Supabase SQL editor (or via the Supabase CLI) AFTER creating the project.
-- See README.md → "Supabase setup" for the full walkthrough.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto"; -- gen_random_uuid()

-- ---------------------------------------------------------------------------
-- users
-- One row per person. id matches auth.users.id (Supabase phone-OTP auth).
-- ---------------------------------------------------------------------------
create table if not exists public.users (
  id          uuid primary key references auth.users (id) on delete cascade,
  phone       text unique,
  username    text unique not null,
  avatar_url  text,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- plans
-- A plan = something to do at a place + time. Posted by one creator.
-- ---------------------------------------------------------------------------
create table if not exists public.plans (
  id             uuid primary key default gen_random_uuid(),
  creator_id     uuid not null references public.users (id) on delete cascade,
  title          text not null,
  location_text  text,
  happens_at     timestamptz,
  created_at     timestamptz not null default now()
);

create index if not exists plans_creator_id_idx on public.plans (creator_id);
create index if not exists plans_happens_at_idx on public.plans (happens_at);

-- ---------------------------------------------------------------------------
-- responses
-- A friend's response to a plan: "down" (I'm Down) or "next_time" (Next Time).
-- One response per user per plan (they can change it).
-- ---------------------------------------------------------------------------
create table if not exists public.responses (
  id          uuid primary key default gen_random_uuid(),
  plan_id     uuid not null references public.plans (id) on delete cascade,
  user_id     uuid not null references public.users (id) on delete cascade,
  type        text not null check (type in ('down', 'next_time')),
  created_at  timestamptz not null default now(),
  unique (plan_id, user_id)
);

create index if not exists responses_plan_id_idx on public.responses (plan_id);

-- ---------------------------------------------------------------------------
-- follows
-- follower_id follows following_id. Friends-only feed is built from this.
-- ---------------------------------------------------------------------------
create table if not exists public.follows (
  follower_id   uuid not null references public.users (id) on delete cascade,
  following_id  uuid not null references public.users (id) on delete cascade,
  created_at    timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create index if not exists follows_following_id_idx on public.follows (following_id);

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Everything is locked down by default. Policies below grant the minimum
-- needed for a friends-only MVP. Adjust as the product grows.
-- ---------------------------------------------------------------------------
alter table public.users     enable row level security;
alter table public.plans     enable row level security;
alter table public.responses enable row level security;
alter table public.follows   enable row level security;

-- users: anyone signed in can read profiles (needed to find/follow friends).
-- A user may only insert/update their own row.
create policy "users readable by authenticated"
  on public.users for select
  to authenticated
  using (true);

create policy "users insert own row"
  on public.users for insert
  to authenticated
  with check (id = auth.uid());

create policy "users update own row"
  on public.users for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- plans: readable if you created it OR you follow the creator (friends-only feed).
create policy "plans readable by creator or follower"
  on public.plans for select
  to authenticated
  using (
    creator_id = auth.uid()
    or exists (
      select 1 from public.follows f
      where f.follower_id = auth.uid()
        and f.following_id = plans.creator_id
    )
  );

create policy "plans insert own"
  on public.plans for insert
  to authenticated
  with check (creator_id = auth.uid());

create policy "plans update own"
  on public.plans for update
  to authenticated
  using (creator_id = auth.uid())
  with check (creator_id = auth.uid());

create policy "plans delete own"
  on public.plans for delete
  to authenticated
  using (creator_id = auth.uid());

-- responses: readable by the plan's creator and by anyone who can see the plan.
create policy "responses readable by plan viewers"
  on public.responses for select
  to authenticated
  using (
    exists (
      select 1 from public.plans p
      where p.id = responses.plan_id
        and (
          p.creator_id = auth.uid()
          or exists (
            select 1 from public.follows f
            where f.follower_id = auth.uid()
              and f.following_id = p.creator_id
          )
        )
    )
  );

create policy "responses upsert own"
  on public.responses for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "responses update own"
  on public.responses for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "responses delete own"
  on public.responses for delete
  to authenticated
  using (user_id = auth.uid());

-- follows: you can read follow rows that involve you, and create/remove your own.
create policy "follows readable involving self"
  on public.follows for select
  to authenticated
  using (follower_id = auth.uid() or following_id = auth.uid());

create policy "follows insert own"
  on public.follows for insert
  to authenticated
  with check (follower_id = auth.uid());

create policy "follows delete own"
  on public.follows for delete
  to authenticated
  using (follower_id = auth.uid());
