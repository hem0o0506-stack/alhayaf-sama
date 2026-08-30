'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { offerSchema } from '@/lib/validations/offer';

export async function createOffer(formData: FormData) {
  const supabase = createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = offerSchema.safeParse({
    ...raw,
    is_active: raw.is_active === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? 'بيانات غير صالحة' };
  }

  const imageFile = formData.get('image') as File | null;
  const videoFile = formData.get('video') as File | null;
  let image_url = parsed.data.image_url || null;
  let video_url = parsed.data.video_url || null;

  if (imageFile && imageFile.size > 0) {
    const path = `${Date.now()}-${imageFile.name}`;
    const { error } = await supabase.storage.from('offers').upload(path, imageFile);
    if (!error) {
      image_url = supabase.storage.from('offers').getPublicUrl(path).data.publicUrl;
    }
  }
  if (videoFile && videoFile.size > 0) {
    const path = `${Date.now()}-${videoFile.name}`;
    const { error } = await supabase.storage.from('videos').upload(path, videoFile);
    if (!error) {
      video_url = supabase.storage.from('videos').getPublicUrl(path).data.publicUrl;
    }
  }

  const { error } = await supabase.from('offers').insert({
    ...parsed.data,
    image_url,
    video_url,
  });

  if (error) return { error: error.message };

  revalidatePath('/admin/offers');
  revalidatePath('/offers');
  revalidatePath('/');
  return { success: true };
}

export async function updateOffer(id: string, formData: FormData) {
  const supabase = createClient();
  const raw = Object.fromEntries(formData.entries());
  const parsed = offerSchema.safeParse({
    ...raw,
    is_active: raw.is_active === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? 'بيانات غير صالحة' };
  }

  const { error } = await supabase.from('offers').update(parsed.data).eq('id', id);
  if (error) return { error: error.message };

  revalidatePath('/admin/offers');
  revalidatePath('/offers');
  revalidatePath('/');
  return { success: true };
}

export async function deleteOffer(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from('offers').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/offers');
  revalidatePath('/offers');
  revalidatePath('/');
  return { success: true };
}

export async function toggleOfferActive(id: string, value: boolean) {
  const supabase = createClient();
  const { error } = await supabase
    .from('offers')
    .update({ is_active: value })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/offers');
  revalidatePath('/offers');
  revalidatePath('/');
  return { success: true };
}
