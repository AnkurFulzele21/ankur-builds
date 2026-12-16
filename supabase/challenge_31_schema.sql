-- Project 31 (31-Day SaaS Challenge Portal) Schema + RLS + Realtime Publication
-- Uses text IDs so both Resend-verified members (p31-...) and Supabase Auth users persist cleanly.

create extension if not exists "pgcrypto";

-- 1. Real Verified Participant Profiles
create table if not exists public.challenge_profiles (
  id text primary key,
  display_name text not null,
  email text unique not null,
  password_hash text,
  verified boolean not null default false,
  avatar_color text not null default '#111111',
  joined_at timestamptz not null default now()
);

alter table public.challenge_profiles enable row level security;

drop policy if exists "Public read verified challenge profiles" on public.challenge_profiles;
create policy "Public read verified challenge profiles"
  on public.challenge_profiles
  for select
  using (verified = true or auth.role() = 'service_role');

drop policy if exists "Service role manages challenge profiles" on public.challenge_profiles;
create policy "Service role manages challenge profiles"
  on public.challenge_profiles
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- 2. Daily Check-in Submissions (Day 1 .. Day 31)
create table if not exists public.challenge_submissions (
  id text primary key,
  user_id text not null references public.challenge_profiles(id) on delete cascade,
  challenge_slug text not null default 'project-31',
  day_number int not null check (day_number between 1 and 31),
  content text not null,
  project_url text,
  is_public boolean not null default true,
  is_late boolean not null default false,
  completed_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, challenge_slug, day_number)
);

alter table public.challenge_submissions enable row level security;

drop policy if exists "Public read challenge submissions" on public.challenge_submissions;
create policy "Public read challenge submissions"
  on public.challenge_submissions
  for select
  using (is_public = true or auth.role() = 'service_role');

drop policy if exists "Service role manages challenge submissions" on public.challenge_submissions;
create policy "Service role manages challenge submissions"
  on public.challenge_submissions
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- 3. Feed Celebrate Reactions
create table if not exists public.challenge_reactions (
  id text primary key,
  submission_id text not null references public.challenge_submissions(id) on delete cascade,
  user_id text not null references public.challenge_profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (submission_id, user_id)
);

alter table public.challenge_reactions enable row level security;

drop policy if exists "Public read challenge reactions" on public.challenge_reactions;
create policy "Public read challenge reactions"
  on public.challenge_reactions
  for select
  using (true);

drop policy if exists "Service role manages challenge reactions" on public.challenge_reactions;
create policy "Service role manages challenge reactions"
  on public.challenge_reactions
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- 4. Organizer Questions (About tab -> Ask a question)
create table if not exists public.challenge_questions (
  id text primary key,
  user_id text references public.challenge_profiles(id) on delete set null,
  author_name text not null,
  question text not null,
  created_at timestamptz not null default now()
);

alter table public.challenge_questions enable row level security;

drop policy if exists "Public read challenge questions" on public.challenge_questions;
create policy "Public read challenge questions"
  on public.challenge_questions
  for select
  using (true);

drop policy if exists "Service role manages challenge questions" on public.challenge_questions;
create policy "Service role manages challenge questions"
  on public.challenge_questions
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- 5. Admin-Only Feed Announcements, Daily Instructions & Polls
create table if not exists public.challenge_feed_posts (
  id text primary key,
  author_id text not null,
  author_name text not null,
  post_type text not null default 'announcement',
  day_number int check (day_number is null or day_number between 1 and 31),
  title text,
  content text not null,
  link_url text,
  pinned boolean not null default false,
  poll_question text,
  poll_options jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.challenge_feed_posts enable row level security;

drop policy if exists "Public read challenge feed posts" on public.challenge_feed_posts;
create policy "Public read challenge feed posts"
  on public.challenge_feed_posts
  for select
  using (true);

drop policy if exists "Service role manages challenge feed posts" on public.challenge_feed_posts;
create policy "Service role manages challenge feed posts"
  on public.challenge_feed_posts
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- 6. Participant Comments on Admin Feed Posts
create table if not exists public.challenge_feed_comments (
  id text primary key,
  post_id text not null references public.challenge_feed_posts(id) on delete cascade,
  user_id text not null references public.challenge_profiles(id) on delete cascade,
  author_name text not null,
  avatar_color text not null default '#111111',
  content text not null,
  created_at timestamptz not null default now()
);

alter table public.challenge_feed_comments enable row level security;

drop policy if exists "Public read challenge feed comments" on public.challenge_feed_comments;
create policy "Public read challenge feed comments"
  on public.challenge_feed_comments
  for select
  using (true);

drop policy if exists "Service role manages challenge feed comments" on public.challenge_feed_comments;
create policy "Service role manages challenge feed comments"
  on public.challenge_feed_comments
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- 7. Participant Poll Votes
create table if not exists public.challenge_poll_votes (
  id text primary key,
  post_id text not null references public.challenge_feed_posts(id) on delete cascade,
  user_id text not null references public.challenge_profiles(id) on delete cascade,
  option_id text not null,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

alter table public.challenge_poll_votes enable row level security;

drop policy if exists "Public read challenge poll votes" on public.challenge_poll_votes;
create policy "Public read challenge poll votes"
  on public.challenge_poll_votes
  for select
  using (true);

drop policy if exists "Service role manages challenge poll votes" on public.challenge_poll_votes;
create policy "Service role manages challenge poll votes"
  on public.challenge_poll_votes
  for all
  using (auth.role() = 'service_role')
  with check (auth.role() = 'service_role');

-- 8. Enable Supabase Realtime publication on all Project 31 tables
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    begin
      alter publication supabase_realtime add table public.challenge_profiles;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.challenge_submissions;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.challenge_reactions;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.challenge_questions;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.challenge_feed_posts;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.challenge_feed_comments;
    exception when duplicate_object then null;
    end;
    begin
      alter publication supabase_realtime add table public.challenge_poll_votes;
    exception when duplicate_object then null;
    end;
  end if;
end $$;
