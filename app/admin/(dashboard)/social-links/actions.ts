'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const linkSchema = z.object({
  label: z.string().min(1, 'الاسم مطلوب'),
  icon_key: z.string().min(1, 'اختر أيقونة'),
  url: z.string().url('رابط غير صالح'),
  sort_order: z.coerce.number().default(0),
  is_visible: z.boolean().default(true),
});

function revalidateAll() {
  revalidatePath('/admin/social-links');
  revalidatePath('/contact');
  revalidatePath('/');
}

export async function createSocialLink(formData: FormData) {
  const supabase = createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = linkSchema.safeParse({
    ...raw,
    is_visible: raw.is_visible === 'on',
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? 'بيانات غير صالحة' };
  }
  const { error } = await supabase.from('social_links').insert(parsed.data);
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}

export async function updateSocialLink(id: string, formData: FormData) {
  const supabase = createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = linkSchema.safeParse({
    ...raw,
    is_visible: raw.is_visible === 'on',
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? 'بيانات غير صالحة' };
  }
  const { error } = await supabase
    .from('social_links')
    .update(parsed.data)
    .eq('id', id);
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}

export async function deleteSocialLink(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from('social_links').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}

export async function toggleSocialLinkVisibility(id: string, value: boolean) {
  const supabase = createClient();
  const { error } = await supabase
    .from('social_links')
    .update({ is_visible: value })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}

export async function reorderSocialLink(id: string, newOrder: number) {
  const supabase = createClient();
  const { error } = await supabase
    .from('social_links')
    .update({ sort_order: newOrder })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}
