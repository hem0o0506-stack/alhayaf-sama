'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';

export async function updateSiteSettings(formData: FormData) {
  const supabase = createClient();
  const entries = Array.from(formData.entries()).filter(
    ([key]) => key !== 'logo'
  );

  const logoFile = formData.get('logo') as File | null;
  if (logoFile && logoFile.size > 0) {
    const path = `logo-${Date.now()}-${logoFile.name}`;
    const { error: uploadError } = await supabase.storage
      .from('branding')
      .upload(path, logoFile, { upsert: true });
    if (!uploadError) {
      const { data: urlData } = supabase.storage
        .from('branding')
        .getPublicUrl(path);
      entries.push(['logo_url', urlData.publicUrl]);
    }
  }

  for (const [key, value] of entries) {
    const { error } = await supabase
      .from('site_settings')
      .upsert({ key, value: String(value) }, { onConflict: 'key' });
    if (error) return { error: error.message };
  }

  revalidatePath('/admin/settings');
  revalidatePath('/');
  revalidatePath('/contact');
  return { success: true };
}
