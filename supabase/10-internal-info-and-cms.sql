-- ============================================================
-- تحديث: معلومات داخلية آمنة للعقار + جدولة ذكية للمحتوى + نصوص الموقع
-- شغّل هذا في Supabase SQL Editor
-- ============================================================

-- ============================================================
-- 1) معلومات داخلية خاصة بالأدمن — جدول منفصل تماماً عن جدول العقارات
-- العام (properties) حتى لو تم عمل SELECT * من طرف الزوار، هذا الجدول
-- لا تربطه أي سياسة قراءة عامة إطلاقاً — الحماية على مستوى قاعدة
-- البيانات نفسها، وليست فقط إخفاءً من الواجهة.
-- ============================================================
create table if not exists property_internal_info (
  property_id uuid primary key references properties(id) on delete cascade,
  owner_name text,
  owner_phone text,
  owner_whatsapp text,
  referred_by text,           -- اسم المسوّق الذي أحضر العرض
  internal_reference text,    -- رقم مرجعي داخلي
  commission_value text,      -- نسبة أو قيمة عمولة المكتب
  contact_status text,        -- حالة التواصل مع صاحب العقار
  last_contact_date date,
  internal_notes text,
  extra_info text,
  updated_at timestamptz not null default now()
);

alter table property_internal_info enable row level security;

-- لا توجد أي سياسة SELECT عامة هنا عمداً — هذا يعني أن أي طلب من متصفح
-- زائر عادي (بدون تسجيل دخول أدمن) لن يحصل على أي صف من هذا الجدول إطلاقاً،
-- بغض النظر عن الاستعلام المُرسل من الواجهة.
drop policy if exists "Admins full access to internal info" on property_internal_info;
create policy "Admins full access to internal info"
  on property_internal_info for all
  using (is_admin())
  with check (is_admin());

-- ============================================================
-- 2) جدولة ذكية لعناصر إدارة المحتوى (تاريخ، أيام أسبوع، وقت، حركة)
-- ============================================================
alter table content_blocks add column if not exists is_animated boolean not null default false;
alter table content_blocks add column if not exists start_date date;
alter table content_blocks add column if not exists end_date date;
alter table content_blocks add column if not exists days_of_week int[]; -- 0=أحد ... 6=سبت، فارغ/NULL = كل الأيام
alter table content_blocks add column if not exists start_time time;
alter table content_blocks add column if not exists end_time time;

-- ============================================================
-- 3) نصوص الموقع القابلة للتعديل بالكامل من الإعدادات
-- نستخدم نفس جدول site_settings الموجود (نظام Key-Value مرن أصلاً)
-- ونضيف مفاتيح جديدة لكل نص ثابت بالموقع.
-- ============================================================
insert into site_settings (key, value) values
  -- الصفحة الرئيسية
  ('home_featured_title', 'العقارات المميزة'),
  ('home_featured_subtitle', 'أفضل ما لدينا حالياً'),
  -- صفحة من نحن
  ('about_title', 'من نحن'),
  ('about_body', ''),
  -- صفحة تواصل معنا
  ('contact_title', 'تواصل معنا'),
  ('contact_subtitle', 'نسعد بتواصلكم معنا عبر أي من القنوات التالية'),
  -- الفوتر
  ('footer_tagline', ''),
  ('footer_copyright', 'جميع الحقوق محفوظة')
on conflict (key) do nothing;
