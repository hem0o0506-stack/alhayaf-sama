'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { z } from 'zod';

const blockSchema = z.object({
  placement: z.enum(['home', 'offers', 'banner', 'announcement', 'special']),
  title: z.string().optional().nullable(),
  body: z.string().optional().nullable(),
  link_url: z.string().url().optional().or(z.literal('')).nullable(),
  sort_order: z.coerce.number().default(0),
  is_active: z.boolean().default(true),
});

function revalidateAll() {
  revalidatePath('/admin/content');
  revalidatePath('/');
  revalidatePath('/offers');
}

export async function createContentBlock(formData: FormData) {
  const supabase = createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = blockSchema.safeParse({
    ...raw,
    is_active: raw.is_active === 'on',
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? 'بيانات غير صالحة' };
  }

  let image_url: string | null = null;
  const imageFile = formData.get('image') as File | null;
  if (imageFile && imageFile.size > 0) {
    const path = `${Date.now()}-${imageFile.name}`;
    const { error } = await supabase.storage.from('branding').upload(path, imageFile);
    if (!error) {
      image_url = supabase.storage.from('branding').getPublicUrl(path).data.publicUrl;
    }
  }

  const { error } = await supabase
    .from('content_blocks')
    .insert({ ...parsed.data, image_url });
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}

export async function updateContentBlock(id: string, formData: FormData) {
  const supabase = createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = blockSchema.safeParse({
    ...raw,
    is_active: raw.is_active === 'on',
  });
  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? 'بيانات غير صالحة' };
  }
  const { error } = await supabase
    .from('content_blocks')
    .update(parsed.data)
    .eq('id', id);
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
