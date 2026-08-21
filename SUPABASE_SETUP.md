# Supabase setup (about five minutes)

1. Create a free project at [supabase.com](https://supabase.com), then open **SQL Editor**.
2. Run the contents of `supabase/schema.sql`.
3. In **Authentication → Providers**, make sure **Email** is enabled. For a fast demo, turn off **Confirm email** in **Authentication → Settings**.
4. Copy `.env.example` to `.env.local` and add the Project URL and publishable (or legacy anon) key from **Settings → API**.
5. Restart `pnpm dev`.

The app works without these variables using browser-local progress, so a network outage will not break the judging flow. Once configured, makers sign in with email/password and their XP, cleared levels, profile, and leaderboard position are stored in Supabase.
