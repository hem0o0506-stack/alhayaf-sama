'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function createCertification(formData: FormData) {
  const supabase = createClient();
  const title = String(formData.get('title') ?? '').trim() || null;
  const file = formData.get('image') as File | null;

  if (!file || file.size === 0) {
    return { error: 'يجب اختيار صورة للاعتماد' };
  }

  const path = `certifications/${Date.now()}-${file.name}`;
  const { error: uploadError } = await supabase.storage
    .from('branding')
    .upload(path, file);
  if (uploadError) {
    return { error: `فشل رفع الصورة: ${uploadError.message}` };
  }

  const { data: urlData } = supabase.storage.from('branding').getPublicUrl(path);
  const { error } = await supabase.from('certifications').insert({
    title,
    image_url: urlData.publicUrl,
  });
  if (error) return { error: error.message };

  revalidatePath('/admin/certifications');
  revalidatePath('/');
  return { success: true };
}

export async function deleteCertification(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from('certifications').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/certifications');
  revalidatePath('/');
  return { success: true };
}

export async function toggleCertification(id: string, value: boolean) {
  const supabase = createClient();
  const { error } = await supabase
    .from('certifications')
    .update({ is_visible: value })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/certifications');
  revalidatePath('/');
  return { success: true };
}
