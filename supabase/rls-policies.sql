-- ============================================================
-- Row Level Security — الهياف سما للعقارات
-- الزوار: قراءة فقط للمحتوى المنشور
-- Admin: كل الصلاحيات (عبر auth.uid() الموجود في admin_profiles)
-- ============================================================

alter table admin_profiles enable row level security;
alter table properties enable row level security;
alter table property_images enable row level security;
alter table offers enable row level security;
alter table social_links enable row level security;
alter table site_settings enable row level security;
alter table content_blocks enable row level security;

-- Helper function: هل المستخدم الحالي أدمن؟
create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from admin_profiles where id = auth.uid()
  );
$$ language sql security definer stable;

-- ===================== admin_profiles =====================
create policy "Admins can view own profile"
  on admin_profiles for select
  using (auth.uid() = id);

-- ===================== properties =====================
create policy "Public can view published properties"
  on properties for select
  using (is_published = true);

create policy "Admins can view all properties"
  on properties for select
  using (is_admin());

create policy "Admins can insert properties"
  on properties for insert
  with check (is_admin());

create policy "Admins can update properties"
  on properties for update
  using (is_admin());

create policy "Admins can delete properties"
  on properties for delete
  using (is_admin());

-- ===================== property_images =====================
create policy "Public can view images of published properties"
  on property_images for select
  using (
    exists (
      select 1 from properties p
      where p.id = property_images.property_id and p.is_published = true
    )
  );

create policy "Admins full access to property_images"
  on property_images for all
  using (is_admin())
  with check (is_admin());

-- ===================== offers =====================
create policy "Public can view active offers"
  on offers for select
  using (is_active = true);

create policy "Admins full access to offers"
  on offers for all
  using (is_admin())
  with check (is_admin());

-- ===================== social_links =====================
create policy "Public can view visible social links"
  on social_links for select
  using (is_visible = true);

create policy "Admins full access to social_links"
  on social_links for all
  using (is_admin())
  with check (is_admin());

-- ===================== site_settings =====================
create policy "Public can read site settings"
  on site_settings for select
  using (true);

create policy "Admins can modify site settings"
  on site_settings for update
  using (is_admin());

create policy "Admins can insert site settings"
  on site_settings for insert
  with check (is_admin());

-- ===================== content_blocks =====================
create policy "Public can view active content blocks"
  on content_blocks for select
  using (is_active = true);

create policy "Admins full access to content_blocks"
  on content_blocks for all
  using (is_admin())
  with check (is_admin());
