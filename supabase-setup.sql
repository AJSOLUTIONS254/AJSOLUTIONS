-- Run this entire file in Supabase Dashboard > SQL Editor.
create table if not exists public.site_content (
  id text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.aj_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.site_content enable row level security;
alter table public.aj_admins enable row level security;

create or replace function public.is_aj_admin()
returns boolean language sql stable security definer
set search_path = public
as $$
  select exists(select 1 from public.aj_admins where user_id = auth.uid());
$$;

drop policy if exists "Public can read website content" on public.site_content;
create policy "Public can read website content" on public.site_content
for select using (true);

drop policy if exists "AJ admins can insert website content" on public.site_content;
create policy "AJ admins can insert website content" on public.site_content
for insert to authenticated with check (public.is_aj_admin());

drop policy if exists "AJ admins can update website content" on public.site_content;
create policy "AJ admins can update website content" on public.site_content
for update to authenticated using (public.is_aj_admin()) with check (public.is_aj_admin());

drop policy if exists "AJ admins can read admin list" on public.aj_admins;
create policy "AJ admins can read admin list" on public.aj_admins
for select to authenticated using (user_id = auth.uid());

insert into public.site_content (id, data)
values ('main', jsonb_build_object(
  'projects','[]'::jsonb,
  'portfolio','[]'::jsonb,
  'testimonials','[]'::jsonb,
  'faqs','[]'::jsonb,
  'settings', jsonb_build_object(
    'tagline','Your trusted partner for success.',
    'intro','AJ Solutions is focused on thoughtful, dependable solutions.',
    'whatsapp','','email','','phone','','address',''
  )
))
on conflict (id) do nothing;

-- IMPORTANT: After creating your admin account in Authentication > Users,
-- copy its UUID and run the next statement after replacing the value:
-- insert into public.aj_admins (user_id) values ('PASTE-ADMIN-USER-UUID-HERE');
