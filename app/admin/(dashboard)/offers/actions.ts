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
    if (error) {
      return { error: `فشل رفع الصورة الرئيسية: ${error.message}` };
    }
    image_url = supabase.storage.from('offers').getPublicUrl(path).data.publicUrl;
  }
  if (videoFile && videoFile.size > 0) {
    const path = `${Date.now()}-${videoFile.name}`;
    const { error } = await supabase.storage.from('videos').upload(path, videoFile);
    if (error) {
      return { error: `فشل رفع الفيديو: ${error.message}` };
    }
    video_url = supabase.storage.from('videos').getPublicUrl(path).data.publicUrl;
  }

  const { data: offer, error } = await supabase
    .from('offers')
    .insert({
      ...parsed.data,
      image_url,
      video_url,
    })
    .select()
    .single();

  if (error) return { error: error.message };

  // رفع صور المعرض الإضافية (Gallery) إن وُجدت
  const galleryFiles = formData.getAll('gallery_images') as File[];
  for (let i = 0; i < galleryFiles.length; i++) {
    const file = galleryFiles[i];
    if (!file || file.size === 0) continue;
    const path = `${offer.id}/${Date.now()}-${i}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('offers')
      .upload(path, file);
    if (uploadError) {
      return { error: `فشل رفع صورة المعرض "${file.name}": ${uploadError.message}` };
    }
    const { data: urlData } = supabase.storage.from('offers').getPublicUrl(path);
    const { error: dbError } = await supabase.from('offer_images').insert({
      offer_id: offer.id,
      image_url: urlData.publicUrl,
      sort_order: i,
      is_cover: false,
    });
    if (dbError) {
      return { error: `تم رفع الصورة لكن فشل حفظ رابطها: ${dbError.message}` };
    }
  }

  revalidatePath('/admin/offers');
  revalidatePath('/offers');
  revalidatePath('/');
  return { success: true, id: offer.id };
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

  // معالجة رفع صورة رئيسية جديدة (إن وجدت) بدون حذف الحالية إن لم يتم اختيار صورة جديدة
  const updateData: Record<string, unknown> = { ...parsed.data };

  const imageFile = formData.get('image') as File | null;
  if (imageFile && imageFile.size > 0) {
    const path = `${id}/${Date.now()}-${imageFile.name}`;
    const { error: uploadError } = await supabase.storage
      .from('offers')
      .upload(path, imageFile);
    if (uploadError) {
      return { error: `فشل رفع الصورة الرئيسية: ${uploadError.message}` };
    }
    updateData.image_url = supabase.storage.from('offers').getPublicUrl(path).data.publicUrl;
  }

  const videoFile = formData.get('video') as File | null;
  if (videoFile && videoFile.size > 0) {
    const path = `${id}/${Date.now()}-${videoFile.name}`;
    const { error: uploadError } = await supabase.storage
      .from('videos')
      .upload(path, videoFile);
    if (uploadError) {
      return { error: `فشل رفع الفيديو: ${uploadError.message}` };
    }
    updateData.video_url = supabase.storage.from('videos').getPublicUrl(path).data.publicUrl;
  }

  const { error } = await supabase.from('offers').update(updateData).eq('id', id);
  if (error) return { error: error.message };

  // رفع صور معرض إضافية جديدة عند التعديل
  const galleryFiles = formData.getAll('gallery_images') as File[];
  const existingGalleryCount = Number(formData.get('existing_gallery_count') ?? 0);
  for (let i = 0; i < galleryFiles.length; i++) {
    const file = galleryFiles[i];
    if (!file || file.size === 0) continue;
    const path = `${id}/${Date.now()}-${i}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('offers')
      .upload(path, file);
    if (uploadError) {
      return { error: `فشل رفع صورة المعرض "${file.name}": ${uploadError.message}` };
    }
    const { data: urlData } = supabase.storage.from('offers').getPublicUrl(path);
    const { error: dbError } = await supabase.from('offer_images').insert({
      offer_id: id,
      image_url: urlData.publicUrl,
      sort_order: existingGalleryCount + i,
      is_cover: false,
    });
    if (dbError) {
      return { error: `تم رفع الصورة لكن فشل حفظ رابطها: ${dbError.message}` };
    }
  }

  revalidatePath('/admin/offers');
  revalidatePath(`/offers/${id}`);
  revalidatePath('/offers');
  revalidatePath('/');
  return { success: true };
}

export async function deleteOfferImage(imageId: string) {
  const supabase = createClient();
  const { error } = await supabase.from('offer_images').delete().eq('id', imageId);
  if (error) return { error: error.message };
  revalidatePath('/admin/offers');
  revalidatePath('/offers');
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
