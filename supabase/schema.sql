-- Run this once in Supabase: SQL Editor > New query > paste > Run
create table if not exists public.entries (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in
    ('sat','jupeb','utme-300','cgpa-5','first-class','awards')),
  name text,                       -- student name (score categories)
  score numeric,                   -- SAT / UTME score, JUPEB points, or CGPA
  score_type text check (score_type in ('sat','utme','jupeb','cgpa')),
  school text,                     -- the student's school or university
  year int,
  caption text,
  image_url text not null,         -- full Cloudinary URL
  public_id text,                  -- Cloudinary public_id
  created_at timestamptz not null default now()
);

create index if not exists entries_cat_idx on public.entries (category, year desc);
create index if not exists entries_score_idx on public.entries (category, score_type, score desc);

alter table public.entries enable row level security;

-- Everyone can view
create policy "public read" on public.entries for select using (true);
-- Only logged-in admins can change data
create policy "admin insert" on public.entries for insert to authenticated with check (true);
create policy "admin update" on public.entries for update to authenticated using (true);
create policy "admin delete" on public.entries for delete to authenticated using (true);
