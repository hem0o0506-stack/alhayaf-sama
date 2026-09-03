'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

/** يحذف فيديو من جدول الفيديوهات المتعددة — فوري ومستقل عن باقي النموذج */
export async function deletePropertyVideo(videoId: string) {
  const supabase = createClient();
  const { error } = await supabase.from('property_videos').delete().eq('id', videoId);
  if (error) return { error: error.message };
  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  return { success: true };
}

/** يحذف الفيديو "القديم" الوحيد (من عمود video_url القديم في جدول العقارات) */
export async function clearLegacyVideo(propertyId: string) {
  const supabase = createClient();
  const { error } = await supabase
    .from('properties')
    .update({ video_url: null })
    .eq('id', propertyId);
  if (error) return { error: error.message };
  revalidatePath('/admin/properties');
  revalidatePath(`/properties/${propertyId}`);
  return { success: true };
}
