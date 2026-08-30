-- ============================================================
-- التحديث الشامل — الهياف سما للعقارات
-- شغّل هذا الملف كاملاً في Supabase SQL Editor
-- ============================================================

-- ============================================================
-- 1) توسيع جدول العقارات — كل الحقول اختيارية
-- ============================================================

-- نظام السعر المرن
alter table properties add column if not exists price_type text default 'fixed';
-- القيم: fixed | min | max | range | on_request | none
alter table properties add column if not exists price_min numeric(14,2);
alter table properties add column if not exists price_max numeric(14,2);
alter table properties add column if not exists current_bid numeric(14,2); -- السوم الحالي

-- الموقع التفصيلي
alter table properties add column if not exists region text;
alter table properties add column if not exists detailed_location text;
alter table properties add column if not exists latitude numeric(10,7);
alter table properties add column if not exists longitude numeric(10,7);

-- المساحات والأبعاد
alter table properties add column if not exists land_area numeric(12,2);
alter table properties add column if not exists building_area numeric(12,2);
alter table properties add column if not exists land_length numeric(10,2);
alter table properties add column if not exists land_width numeric(10,2);
alter table properties add column if not exists land_depth numeric(10,2);
alter table properties add column if not exists frontage_length numeric(10,2);
alter table properties add column if not exists extra_dimensions text;

-- تفاصيل المبنى
alter table properties add column if not exists rooms int;
alter table properties add column if not exists living_rooms int;
alter table properties add column if not exists majlis_count int;
alter table properties add column if not exists kitchens int;
alter table properties add column if not exists parking_spots int;
alter table properties add column if not exists floors int;
alter table properties add column if not exists property_age int;
alter table properties add column if not exists build_year int;

-- المميزات والخدمات (مصفوفة نصية)
alter table properties add column if not exists features text[] default '{}';

-- الواجهات (مصفوفة نصية)
alter table properties add column if not exists facades text[] default '{}';

-- الشوارع المحيطة (JSON: [{direction, width}])
alter table properties add column if not exists streets jsonb default '[]'::jsonb;

-- معلومات إضافية وتواريخ
alter table properties add column if not exists additional_info text;
alter table properties add column if not exists published_at timestamptz default now();

-- الغرض الموسّع
alter table properties add column if not exists purpose_text text;

-- عداد المشاهدات
alter table properties add column if not exists view_count int not null default 0;

-- جعل كل الحقول القديمة اختيارية بالكامل
alter table properties alter column price drop not null;
alter table properties alter column city drop not null;
alter table properties alter column district drop not null;
alter table properties alter column property_type drop not null;
alter table properties alter column purpose drop not null;

-- الحالات الجديدة
do $$
begin
  if not exists (select 1 from pg_enum where enumlabel = 'available'
    and enumtypid = 'property_status'::regtype) then
    alter type property_status add value 'available';
  end if;
  if not exists (select 1 from pg_enum where enumlabel = 'reserved'
    and enumtypid = 'property_status'::regtype) then
    alter type property_status add value 'reserved';
  end if;
  if not exists (select 1 from pg_enum where enumlabel = 'unavailable'
    and enumtypid = 'property_status'::regtype) then
    alter type property_status add value 'unavailable';
  end if;
end$$;

-- ============================================================
-- 2) روابط العقار المخصصة (أيقونة + اسم + رابط)
-- ============================================================
create table if not exists property_links (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references properties(id) on delete cascade,
  label text not null,
  icon_key text not null default 'Link2',
  url text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_property_links_property on property_links(property_id);

alter table property_links enable row level security;

drop policy if exists "Public can view links of published properties" on property_links;
create policy "Public can view links of published properties"
  on property_links for select
  using (exists (select 1 from properties p where p.id = property_links.property_id and p.is_published = true));

drop policy if exists "Admins full access to property_links" on property_links;
create policy "Admins full access to property_links"
  on property_links for all using (is_admin()) with check (is_admin());

-- ============================================================
-- 3) فيديوهات العقار المتعددة
-- ============================================================
create table if not exists property_videos (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references properties(id) on delete cascade,
  video_url text not null,
  is_external boolean not null default false,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists idx_property_videos_property on property_videos(property_id);

alter table property_videos enable row level security;

drop policy if exists "Public can view videos of published properties" on property_videos;
create policy "Public can view videos of published properties"
  on property_videos for select
  using (exists (select 1 from properties p where p.id = property_videos.property_id and p.is_published = true));

drop policy if exists "Admins full access to property_videos" on property_videos;
create policy "Admins full access to property_videos"
  on property_videos for all using (is_admin()) with check (is_admin());

-- ============================================================
-- 4) الاعتمادات والشهادات
-- ============================================================
create table if not exists certifications (
  id uuid primary key default uuid_generate_v4(),
  title text,
  image_url text not null,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz not null default now()
);

alter table certifications enable row level security;

drop policy if exists "Public can view visible certifications" on certifications;
create policy "Public can view visible certifications"
  on certifications for select using (is_visible = true);

drop policy if exists "Admins full access to certifications" on certifications;
create policy "Admins full access to certifications"
  on certifications for all using (is_admin()) with check (is_admin());

-- ============================================================
-- 5) نظام الإحصائيات — زيارات الموقع
-- ============================================================
create table if not exists page_views (
  id uuid primary key default uuid_generate_v4(),
  visitor_hash text not null,       -- بصمة مجهولة للزائر (لا تُخزَّن بيانات شخصية)
  path text not null,
  property_id uuid references properties(id) on delete set null,
  viewed_at timestamptz not null default now(),
  view_date date not null default current_date
);

create index if not exists idx_page_views_date on page_views(view_date);
create index if not exists idx_page_views_property on page_views(property_id);
create index if not exists idx_page_views_visitor_date on page_views(visitor_hash, view_date);

alter table page_views enable row level security;

-- السماح بتسجيل الزيارات من الزوار (كتابة فقط، بدون قراءة)
drop policy if exists "Anyone can insert page views" on page_views;
create policy "Anyone can insert page views"
  on page_views for insert with check (true);

-- القراءة للأدمن فقط
drop policy if exists "Admins can read page views" on page_views;
create policy "Admins can read page views"
  on page_views for select using (is_admin());

-- دالة لزيادة عداد مشاهدات العقار
create or replace function increment_property_views(prop_id uuid)
returns void as $$
  update properties set view_count = view_count + 1 where id = prop_id;
$$ language sql security definer;

-- ============================================================
-- 6) إعدادات معلومات المكتب (تُضاف لجدول site_settings الموجود)
-- ============================================================
insert into site_settings (key, value) values
  ('office_name', ''),
  ('office_description', ''),
  ('office_email', ''),
  ('office_website', ''),
  ('office_address', '')
on conflict (key) do nothing;
