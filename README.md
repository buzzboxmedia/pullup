# Pull Up

A social app for teens: post a plan (what + where + when), friends respond **I'm Down** or **Next Time**. No group chats, just clean plan posts.

**Prototype:** https://buzzboxmedia.com/pullup

## Tech stack

- **React Native + Expo (SDK 56, managed workflow)** with TypeScript
- **Expo Router** (file-based navigation)
- **Supabase** (Postgres, auth via phone OTP, realtime, storage)
- **Expo Notifications** (push, asked for after the first "I'm Down")

## Quick start (development)

> Code lives in `~/Code/pullup` (local, **not** in Dropbox). Never run `npm install` inside a Dropbox folder.

```bash
cd ~/Code/pullup
npm install                 # first time only
cp .env.example .env        # then fill in your Supabase values (see below)
npx expo start              # press i (iOS sim), a (Android), or scan the QR with Expo Go
```

You need [Expo Go](https://expo.dev/go) on your phone (or an iOS/Android simulator) to run it.

## What's done (Phase 0 — foundation)

- Expo project initialized with Expo Router, TypeScript, Reanimated.
- Supabase client (`lib/supabase.ts`) with on-device session persistence.
- Auth context + route gating (`lib/auth.tsx`, `app/_layout.tsx`) — signed-out users see the auth flow, signed-in users see the app.
- **Phone OTP auth flow:** enter number → verify code → pick username (`app/(auth)/`).
- **Feed** of friends' plans with optimistic I'm Down / Next Time (`app/(tabs)/index.tsx`).
- **Create plan** with title, optional location, optional date/time picker (`app/(tabs)/create.tsx`).
- **Find friends** by username, follow/unfollow (`app/(tabs)/friends.tsx`).
- **Profile** with sign out + account-deletion stub (`app/(tabs)/profile.tsx`).
- **Plan detail** screen with deep-link route `pullup://plans/[id]` (`app/plans/[id].tsx`).
- SQL schema + Row Level Security as a migration (`supabase/migrations/0001_init.sql`).
- Mobile patterns wired: medium haptic on I'm Down; push permission requested only after the first I'm Down (`lib/notifications.ts`).

Everything talks to Supabase but **no live Supabase project exists yet** — create one (below) and the app comes alive.

## What's next

- [ ] Create the live Supabase project + run the migration (see below).
- [ ] Enable phone auth with an SMS provider (Twilio) in Supabase.
- [ ] Store + send Expo push tokens (table + edge function). Token fetch is stubbed in `lib/notifications.ts`.
- [ ] Push notifications: "X is down for your plan", "Y posted a plan".
- [ ] Contacts import for friend discovery (`expo-contacts`, explicit action only) — stubbed in `friends.tsx`.
- [ ] Account deletion edge function (Apple requires an in-app path) — stubbed in `profile.tsx`.
- [ ] Avatars (Supabase storage).
- [ ] Realtime feed updates (Supabase realtime subscriptions).
- [ ] DOB gate at signup (COPPA, minimum age 13).
- [ ] Privacy policy.

## Supabase setup (what Baron needs to do manually)

The code is ready; it just needs a real backend. Steps:

1. **Create the project** at https://supabase.com/dashboard → New project. Pick a region close to users, set a strong DB password (save it in Keychain, not here).
2. **Run the schema.** In the dashboard go to **SQL Editor → New query**, paste the entire contents of `supabase/migrations/0001_init.sql`, and run it. This creates the four tables (`users`, `plans`, `responses`, `follows`) and all Row Level Security policies.
   - Alternatively with the Supabase CLI: `supabase link --project-ref <ref>` then `supabase db push`.
3. **Enable phone auth.** Dashboard → **Authentication → Sign In / Providers → Phone**. Turn it on and connect an SMS provider (Twilio is easiest — needs a Twilio account SID, auth token, and a messaging service / phone number). Without this, OTP texts won't send.
4. **Grab the API keys.** Dashboard → **Project Settings → API**. Copy:
   - **Project URL** → `EXPO_PUBLIC_SUPABASE_URL`
   - **anon public key** → `EXPO_PUBLIC_SUPABASE_ANON_KEY`
5. **Fill in `.env`.** `cp .env.example .env` and paste the two values. Restart `npx expo start` so they're picked up.

The anon key is meant to be public (it ships in the app bundle). Data is protected by the RLS policies in the migration, never by hiding the key. **Never put the `service_role` key in this app.**

After that, sign up with a real phone number and you're in.

## EAS / TestFlight pipeline

> _Placeholder — Mo is configuring EAS in parallel. Mo, fill this in._
>
> Expected to cover: `eas.json` profiles (development / preview / production), `eas build` for iOS + Android, push credentials, and `eas submit` to TestFlight / Play internal testing.
>
> Notes already in place:
> - `app.json` has `ios.bundleIdentifier` / `android.package` = `com.buzzbox.pullup`, a `runtimeVersion` policy, and `extra.eas.projectId` / `updates.url` placeholders to be filled by `eas init` / `eas update:configure`.
> - **Apple Developer account ($99/yr)** is required before the first iOS build / TestFlight upload.

## Project layout

```
app/
  _layout.tsx          # root: AuthProvider + auth/app route gating
  (auth)/              # phone OTP flow: phone → verify → username
  (tabs)/              # signed-in app: feed, create, friends, profile
  plans/[id].tsx       # plan detail (deep-link target)
components/
  ui.tsx               # tiny shared kit (Screen, Button, Input, Title...)
  PlanCard.tsx         # feed card with I'm Down / Next Time
lib/
  supabase.ts          # Supabase client
  auth.tsx             # auth context + useAuth()
  plans.ts             # feed / create / respond queries
  follows.ts           # search / follow / unfollow
  notifications.ts     # lazy push-permission helper
  types.ts             # DB row types
supabase/
  migrations/0001_init.sql   # schema + RLS
```

## House rules

- Keep it simple — this is an MVP a teenager will iterate on.
- Never `npm install` inside Dropbox. This repo lives in `~/Code/`.
- Test on a real device before shipping.
- Have fun building this.
