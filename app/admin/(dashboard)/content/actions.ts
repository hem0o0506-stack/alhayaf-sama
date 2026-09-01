'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

function txt(formData: FormData, key: string): string | null {
  const v = formData.get(key);
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s === '' ? null : s;
}

function buildBlockData(formData: FormData) {
  const daysRaw = formData.getAll('days_of_week').map(Number).filter((n) => !isNaN(n));

  return {
    placement: txt(formData, 'placement') ?? 'home',
    title: txt(formData, 'title'),
    body: txt(formData, 'body'),
    link_url: txt(formData, 'link_url'),
    is_active: formData.get('is_active') === 'on',
    is_animated: formData.get('is_animated') === 'on',
    start_date: txt(formData, 'start_date'),
    end_date: txt(formData, 'end_date'),
    days_of_week: daysRaw.length > 0 ? daysRaw : null,
    start_time: txt(formData, 'start_time'),
    end_time: txt(formData, 'end_time'),
  };
}

function revalidateAll() {
  revalidatePath('/admin/content');
  revalidatePath('/');
  revalidatePath('/offers');
  revalidatePath('/about');
}

export async function createContentBlock(formData: FormData) {
  const supabase = createClient();
  const data = buildBlockData(formData);

  let image_url: string | null = null;
  const imageFile = formData.get('image') as File | null;
  if (imageFile && imageFile.size > 0) {
    const path = `${Date.now()}-${imageFile.name}`;
    const { error } = await supabase.storage.from('branding').upload(path, imageFile);
    if (error) return { error: `فشل رفع الصورة: ${error.message}` };
    image_url = supabase.storage.from('branding').getPublicUrl(path).data.publicUrl;
  }

  const { error } = await supabase.from('content_blocks').insert({ ...data, image_url });
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}

export async function updateContentBlock(id: string, formData: FormData) {
  const supabase = createClient();
  const data = buildBlockData(formData);

  const updateData: Record<string, unknown> = { ...data };
  const imageFile = formData.get('image') as File | null;
  if (imageFile && imageFile.size > 0) {
    const path = `${Date.now()}-${imageFile.name}`;
    const { error } = await supabase.storage.from('branding').upload(path, imageFile);
    if (error) return { error: `فشل رفع الصورة: ${error.message}` };
    updateData.image_url = supabase.storage.from('branding').getPublicUrl(path).data.publicUrl;
  }

  const { error } = await supabase.from('content_blocks').update(updateData).eq('id', id);
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}

export async function deleteContentBlock(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from('content_blocks').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}
