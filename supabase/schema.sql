-- ============================================================
-- الهياف سما للعقارات — Database Schema
-- Run this in Supabase SQL Editor
-- ============================================================

create extension if not exists "uuid-ossp";

-- ============================================================
-- 1) ADMIN PROFILES
-- ============================================================
create table if not exists admin_profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  avatar_url text,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 2) PROPERTIES
-- ============================================================
create type property_purpose as enum ('sale', 'rent');
create type property_status as enum ('for_sale', 'for_rent', 'sold', 'rented');

create table if not exists properties (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  slug text not null unique,
  property_type text not null,            -- شقة، فيلا، أرض، عمارة...
  purpose property_purpose not null,
  status property_status not null default 'for_sale',
  price numeric(12,2) not null,
  city text not null,
  district text not null,
  area_sqm numeric(10,2),
  bedrooms int,
  bathrooms int,
  description text,
  video_url text,
  external_url text,
  map_url text,
  is_featured boolean not null default false,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_properties_city on properties(city);
create index if not exists idx_properties_district on properties(district);
create index if not exists idx_properties_purpose on properties(purpose);
create index if not exists idx_properties_featured on properties(is_featured);
create index if not exists idx_properties_published on properties(is_published);

-- ============================================================
-- 3) PROPERTY IMAGES
-- ============================================================
create table if not exists property_images (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references properties(id) on delete cascade,
  image_url text not null,
  sort_order int not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_property_images_property on property_images(property_id);

-- ============================================================
-- 4) OFFERS
-- ============================================================
create table if not exists offers (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text,
  image_url text,
  video_url text,
  external_url text,
  start_date date,
  end_date date,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 5) SOCIAL LINKS (نظام مرن بالكامل)
-- ============================================================
create table if not exists social_links (
  id uuid primary key default uuid_generate_v4(),
  label text not null,          -- مثال: واتساب
  icon_key text not null,       -- مطابق لاسم أيقونة Lucide أو مخصص
  url text not null,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================
-- 6) SITE SETTINGS (Key-Value مرن)
-- ============================================================
create table if not exists site_settings (
  key text primary key,          -- مثال: hero_title, phone_number, logo_url
  value text,
  updated_at timestamptz not null default now()
);

-- قيم افتراضية أولية
insert into site_settings (key, value) values
  ('site_name', 'الهياف سما للعقارات'),
  ('hero_title', 'الهياف سما للعقارات'),
  ('hero_subtitle', 'شريكك الموثوق في عالم العقارات'),
  ('logo_url', ''),
  ('phone_number', ''),
  ('whatsapp_number', '')
on conflict (key) do nothing;

-- ============================================================
-- 7) CONTENT BLOCKS (CMS بسيط)
-- ============================================================
create type content_placement as enum ('home', 'offers', 'banner', 'announcement', 'special');

create table if not exists content_blocks (
  id uuid primary key default uuid_generate_v4(),
  placement content_placement not null,
  title text,
  body text,
  image_url text,
  video_url text,
  link_url text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Trigger: updated_at auto-update
-- ============================================================
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger trg_properties_updated_at before update on properties
  for each row execute function set_updated_at();

create trigger trg_offers_updated_at before update on offers
  for each row execute function set_updated_at();
