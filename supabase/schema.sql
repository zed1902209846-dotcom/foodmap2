create extension if not exists "pgcrypto";

create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  osm_type text not null,
  osm_id bigint not null,
  name text not null,
  category text not null,
  cuisine text[] not null default '{}',
  latitude double precision not null,
  longitude double precision not null,
  address text,
  phone text,
  website text,
  opening_hours text,
  source text not null default 'openstreetmap',
  source_tags jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (osm_type, osm_id)
);

create index if not exists shops_category_idx on public.shops (category);
create index if not exists shops_cuisine_idx on public.shops using gin (cuisine);
create index if not exists shops_lat_lng_idx on public.shops (latitude, longitude);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  rating integer not null check (rating between 1 and 5),
  nickname text,
  text text not null check (char_length(text) between 8 and 1000),
  visit_date date,
  recommended_dishes text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  ip_hash text,
  moderated_at timestamptz,
  moderated_by uuid,
  created_at timestamptz not null default now()
);

create index if not exists reviews_shop_status_idx on public.reviews (shop_id, status);
create index if not exists reviews_status_created_idx on public.reviews (status, created_at desc);
create index if not exists reviews_ip_created_idx on public.reviews (ip_hash, created_at desc);

create table if not exists public.import_runs (
  id uuid primary key default gen_random_uuid(),
  bbox text not null,
  imported_count integer not null default 0,
  skipped_count integer not null default 0,
  errors jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.shops enable row level security;
alter table public.reviews enable row level security;
alter table public.import_runs enable row level security;

create policy "public can read shops" on public.shops for select using (true);
create policy "public can read approved reviews" on public.reviews for select using (status = 'approved');
