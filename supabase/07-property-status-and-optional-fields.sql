-- ============================================================
-- تحديث: حالات العقار الجديدة + جعل السعر اختيارياً
-- شغّل هذا في Supabase SQL Editor
-- ============================================================

-- 1) إضافة الحالات الجديدة لنوع property_status
alter type property_status add value if not exists 'available';
alter type property_status add value if not exists 'reserved';
alter type property_status add value if not exists 'unavailable';

-- 2) جعل السعر اختيارياً (بعض العقارات "السعر عند التواصل")
alter table properties alter column price drop not null;

-- 3) جعل باقي الحقول الوصفية اختيارية بالكامل
alter table properties alter column city drop not null;
alter table properties alter column district drop not null;
alter table properties alter column property_type drop not null;

-- 4) عمود لتاريخ النشر القابل للتعديل يدوياً من لوحة الأدمن
alter table properties add column if not exists published_at timestamptz default now();
