'use server';

import { headers } from 'next/headers';
import { createHash } from 'crypto';
import { createClient } from '@/lib/supabase/server';

/**
 * يسجّل زيارة صفحة مع بصمة مجهولة للزائر.
 * لا تُخزَّن أي بيانات شخصية — فقط تجزئة (hash) غير قابلة للعكس
 * تُستخدم للتمييز بين "عدد الزوار" و"عدد الزيارات" ومنع تضخيم الأرقام بالتحديث المتكرر.
 */
export async function recordPageView(path: string, propertyId?: string) {
  try {
    const supabase = createClient();
    const headersList = headers();

    // لا نحتسب زيارات الأدمن حتى لا تتضخم الإحصائيات
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) return;

    const ip =
      headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ??
      headersList.get('x-real-ip') ??
      'unknown';
    const ua = headersList.get('user-agent') ?? 'unknown';

    // بصمة يومية: نفس الزائر في نفس اليوم = بصمة واحدة
    const today = new Date().toISOString().slice(0, 10);
    const visitorHash = createHash('sha256')
      .update(`${ip}|${ua}|${today}`)
      .digest('hex')
      .slice(0, 32);

    await supabase.from('page_views').insert({
      visitor_hash: visitorHash,
      path,
      property_id: propertyId ?? null,
    });

    if (propertyId) {
      await supabase.rpc('increment_property_views', { prop_id: propertyId });
    }
  } catch {
    // تتبّع الزيارات لا يجب أن يعطّل الصفحة أبداً
  }
}
