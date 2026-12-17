-- =====================================================================
-- Cheeky's Glam House — Supabase schema
-- Run in Supabase SQL editor (or `supabase db push`). Safe to re-run.
-- Every content table stores the full app object in `data jsonb` plus typed
-- columns for querying, uniqueness and constraints.
-- =====================================================================
create extension if not exists btree_gist;

-- ---------- Catalog ----------
create table if not exists service_categories (
  id text primary key, label text not null, sort int default 0
);
insert into service_categories (id, label, sort) values
  ('manicures','Manicures',1),('pedicures','Pedicures',2),('enhancements','Nail Enhancements',3),
  ('addons','Nail Art & Add-Ons',4),('toothgems','Tooth Gems',5),('packages','Packages',6),('specials','Specials',7)
on conflict (id) do nothing;

create table if not exists services (
  id text primary key, category text references service_categories(id), enabled boolean default false,
  sort int default 0, data jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists add_ons (
  id text primary key, enabled boolean default false, approved boolean default false,
  sort int default 0, data jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now()
);

-- ---------- Customers ----------
create table if not exists customers (
  id text primary key, email text unique not null, sort int default 0,
  data jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists notification_preferences (
  customer_id text primary key references customers(id) on delete cascade,
  email boolean default true, sms boolean default false, updated_at timestamptz default now()
);

-- ---------- Scheduling ----------
create table if not exists business_settings (
  id text primary key default 'main', data jsonb not null, updated_at timestamptz default now()
);
create table if not exists availability (
  weekday int primary key check (weekday between 0 and 6), open boolean default false,
  start_time text, end_time text, break_start text, break_end text
);
create table if not exists blocked_dates (
  date date primary key, reason text
);
create table if not exists appointments (
  id text primary key,
  ref text unique not null,
  customer_id text not null,           -- '__block__' = owner personal time
  date date not null,
  start_min int not null,
  duration_min int not null,
  span int4range not null,             -- [start, start + duration + buffer)
  status text not null check (status in ('requested','confirmed','completed','cancelled','no-show')),
  manage_token text not null,
  sort int default 0,
  data jsonb not null,
  created_at timestamptz default now(), updated_at timestamptz default now(),
  -- Hard guarantee against double booking, even under concurrent requests:
  constraint no_double_booking exclude using gist (date with =, span with &&)
    where (status in ('requested','confirmed'))
);
create index if not exists appointments_customer_idx on appointments(customer_id);
create index if not exists appointments_date_idx on appointments(date);

-- ---------- Payments ----------
create table if not exists payments (
  id text primary key, appointment_id text references appointments(id) on delete set null,
  stripe_session_id text unique, amount numeric(10,2) not null, status text not null,
  created_at timestamptz default now()
);

-- ---------- Marketing & content ----------
create table if not exists promotions (
  id text primary key, code text unique, active boolean default false,
  sort int default 0, data jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists gallery_images (
  id text primary key, published boolean default false,
  sort int default 0, data jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists reviews (
  id text primary key, approved boolean default false,
  sort int default 0, data jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists policies (
  id text primary key, sort int default 0, data jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists banners (
  id text primary key, sort int default 0, data jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists care_guides (
  id text primary key, slug text unique, published boolean default false,
  sort int default 0, data jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now()
);
create table if not exists contact_inquiries (
  id text primary key, handled boolean default false,
  sort int default 0, data jsonb not null, created_at timestamptz default now(), updated_at timestamptz default now()
);

-- ---------- Logs ----------
create table if not exists email_log (
  id bigint generated always as identity primary key, to_email text, template text, subject text, provider_id text, created_at timestamptz default now()
);
create table if not exists reminder_log (
  appointment_id text not null, kind text not null, created_at timestamptz default now(),
  primary key (appointment_id, kind)
);

-- ---------- updated_at trigger ----------
create or replace function touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
do $$ declare t text; begin
  foreach t in array array['services','add_ons','customers','appointments','promotions','gallery_images','reviews','policies','banners','care_guides','contact_inquiries','business_settings'] loop
    execute format('drop trigger if exists touch_%1$s on %1$s; create trigger touch_%1$s before update on %1$s for each row execute function touch_updated_at();', t);
  end loop;
end $$;

-- ---------- Row Level Security ----------
-- All writes and all private reads go through server routes using the service-role key
-- after verifying the caller. Anonymous/browser clients get read access to published
-- content only and NO access to customers, appointments, payments or inquiries.
do $$ declare t text; begin
  foreach t in array array['service_categories','services','add_ons','customers','notification_preferences','business_settings','availability','blocked_dates','appointments','payments','promotions','gallery_images','reviews','policies','banners','care_guides','contact_inquiries','email_log','reminder_log'] loop
    execute format('alter table %I enable row level security;', t);
  end loop;
end $$;

drop policy if exists "public read categories" on service_categories;
create policy "public read categories" on service_categories for select using (true);
drop policy if exists "public read services" on services;
create policy "public read services" on services for select using (enabled);
drop policy if exists "public read add_ons" on add_ons;
create policy "public read add_ons" on add_ons for select using (enabled);
drop policy if exists "public read gallery" on gallery_images;
create policy "public read gallery" on gallery_images for select using (published);
drop policy if exists "public read reviews" on reviews;
create policy "public read reviews" on reviews for select using (approved);
drop policy if exists "public read policies" on policies;
create policy "public read policies" on policies for select using (true);
drop policy if exists "public read banners" on banners;
create policy "public read banners" on banners for select using (true);
drop policy if exists "public read care" on care_guides;
create policy "public read care" on care_guides for select using (published);

-- ---------- Storage ----------
-- private-uploads: client inspiration photos (served only via short-lived signed URLs)
-- site-media:      owner-uploaded public images (gallery, banners, service photos)
insert into storage.buckets (id, name, public) values ('private-uploads','private-uploads', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('site-media','site-media', true) on conflict (id) do nothing;
