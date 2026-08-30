-- ============================================================
-- تحديث: إضافة السعر للعروض + جدول صور المعرض (Gallery)
-- شغّل هذا الملف في Supabase SQL Editor بعد الملفات الثلاثة الأولى
-- ============================================================

-- إضافة عمود السعر لجدول العروض (اختياري)
alter table offers add column if not exists price numeric(12,2);

-- جدول صور المعرض الإضافية لكل عرض
create table if not exists offer_images (
  id uuid primary key default uuid_generate_v4(),
  offer_id uuid not null references offers(id) on delete cascade,
  image_url text not null,
  sort_order int not null default 0,
  is_cover boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_offer_images_offer on offer_images(offer_id);

alter table offer_images enable row level security;

create policy "Public can view images of active offers"
  on offer_images for select
  using (
    exists (select 1 from offers o where o.id = offer_images.offer_id and o.is_active = true)
  );

create policy "Admins full access to offer_images"
  on offer_images for all
  using (is_admin())
  with check (is_admin());
