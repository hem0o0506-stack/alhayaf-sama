'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { propertySchema } from '@/lib/validations/property';
import { slugify } from '@/lib/utils';

export async function createProperty(formData: FormData) {
  const supabase = createClient();

  const raw = Object.fromEntries(formData.entries());
  const parsed = propertySchema.safeParse({
    ...raw,
    is_featured: raw.is_featured === 'on',
    is_published: raw.is_published === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? 'بيانات غير صالحة' };
  }

  const slug = `${slugify(parsed.data.title)}-${Date.now()}`;

  const { data: property, error } = await supabase
    .from('properties')
    .insert({ ...parsed.data, slug })
    .select()
    .single();

  if (error) return { error: error.message };

  // رفع الصور المتعددة إن وُجدت
  const files = formData.getAll('images') as File[];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!file || file.size === 0) continue;
    const path = `${property.id}/${Date.now()}-${i}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('properties')
      .upload(path, file);
    if (uploadError) {
      return {
        error: `فشل رفع الصورة "${file.name}": ${uploadError.message}`,
      };
    }
    const { data: urlData } = supabase.storage
      .from('properties')
      .getPublicUrl(path);
    const { error: dbError } = await supabase.from('property_images').insert({
      property_id: property.id,
      image_url: urlData.publicUrl,
      sort_order: i,
      is_cover: i === 0,
    });
    if (dbError) {
      return {
        error: `تم رفع الصورة لكن فشل حفظ رابطها: ${dbError.message}`,
      };
    }
  }

  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  revalidatePath('/');
  return { success: true, id: property.id };
}

export async function updateProperty(id: string, formData: FormData) {
  const supabase = createClient();

  const raw = Object.fromEntries(formData.entries());
  const parsed = propertySchema.safeParse({
    ...raw,
    is_featured: raw.is_featured === 'on',
    is_published: raw.is_published === 'on',
  });

  if (!parsed.success) {
    return { error: parsed.error.errors[0]?.message ?? 'بيانات غير صالحة' };
  }

  const { error } = await supabase
    .from('properties')
    .update(parsed.data)
    .eq('id', id);

  if (error) return { error: error.message };

  const files = formData.getAll('images') as File[];
  const existingCount = Number(formData.get('existing_images_count') ?? 0);
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!file || file.size === 0) continue;
    const path = `${id}/${Date.now()}-${i}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('properties')
      .upload(path, file);
    if (uploadError) {
      return {
        error: `فشل رفع الصورة "${file.name}": ${uploadError.message}`,
      };
    }
    const { data: urlData } = supabase.storage
      .from('properties')
      .getPublicUrl(path);
    const { error: dbError } = await supabase.from('property_images').insert({
      property_id: id,
      image_url: urlData.publicUrl,
      sort_order: existingCount + i,
      is_cover: existingCount === 0 && i === 0,
    });
    if (dbError) {
      return {
        error: `تم رفع الصورة لكن فشل حفظ رابطها: ${dbError.message}`,
      };
    }
  }

  revalidatePath('/admin/properties');
  revalidatePath(`/properties/${id}`);
  revalidatePath('/properties');
  revalidatePath('/');
  return { success: true };
}

export async function deleteProperty(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from('properties').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  revalidatePath('/');
  return { success: true };
}

export async function togglePropertyField(
  id: string,
  field: 'is_published' | 'is_featured',
  value: boolean
) {
  const supabase = createClient();
  const { error } = await supabase
    .from('properties')
    .update({ [field]: value })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  revalidatePath('/');
  return { success: true };
}

export async function deletePropertyImage(imageId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('property_images')
    .delete()
    .eq('id', imageId);
  if (error) return { error: error.message };
  revalidatePath('/admin/properties');
  return { success: true };
}
