-- ============================================================
-- Supabase Storage Buckets — الهياف سما للعقارات
-- شغّل هذا في SQL Editor بعد إنشاء الجداول
-- ============================================================

insert into storage.buckets (id, name, public)
values
  ('properties', 'properties', true),
  ('offers', 'offers', true),
  ('videos', 'videos', true),
  ('branding', 'branding', true)
on conflict (id) do nothing;

-- قراءة عامة للملفات (لأن العرض للزوار)
create policy "Public read properties bucket"
  on storage.objects for select
  using (bucket_id = 'properties');

create policy "Public read offers bucket"
  on storage.objects for select
  using (bucket_id = 'offers');

create policy "Public read videos bucket"
  on storage.objects for select
  using (bucket_id = 'videos');

create policy "Public read branding bucket"
  on storage.objects for select
  using (bucket_id = 'branding');

-- الرفع/التعديل/الحذف للأدمن فقط
create policy "Admins can upload to properties bucket"
  on storage.objects for insert
  with check (bucket_id = 'properties' and is_admin());

create policy "Admins can upload to offers bucket"
  on storage.objects for insert
  with check (bucket_id = 'offers' and is_admin());

create policy "Admins can upload to videos bucket"
  on storage.objects for insert
  with check (bucket_id = 'videos' and is_admin());

create policy "Admins can upload to branding bucket"
  on storage.objects for insert
  with check (bucket_id = 'branding' and is_admin());

create policy "Admins can delete from all buckets"
  on storage.objects for delete
  using (
    bucket_id in ('properties','offers','videos','branding') and is_admin()
  );

create policy "Admins can update files in all buckets"
  on storage.objects for update
  using (
    bucket_id in ('properties','offers','videos','branding') and is_admin()
  );
