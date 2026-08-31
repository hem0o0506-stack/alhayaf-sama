'use server';

import { headers } from 'next/headers';
import { createHash } from 'crypto';
import { createClient } from '@/lib/supabase/server';

function getVisitorHash(headersList: ReturnType<typeof headers>) {
  const ip =
    headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    headersList.get('x-real-ip') ??
    'unknown';
  const ua = headersList.get('user-agent') ?? 'unknown';
  const today = new Date().toISOString().slice(0, 10);
  return createHash('sha256')
    .update(`${ip}|${ua}|${today}`)
    .digest('hex')
    .slice(0, 32);
}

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

    const visitorHash = getVisitorHash(headersList);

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

/**
 * يسجّل حدث تفاعل (نقرة واتساب، اتصال، مشاركة، نسخ رابط).
 */
export async function recordInteraction(
  eventType: 'whatsapp_click' | 'call_click' | 'share_click' | 'copy_link_click',
  propertyId?: string
) {
  try {
    const supabase = createClient();
    const headersList = headers();
    const visitorHash = getVisitorHash(headersList);

    await supabase.from('interaction_events').insert({
      event_type: eventType,
      property_id: propertyId ?? null,
      visitor_hash: visitorHash,
    });
  } catch {
    // التتبع لا يجب أن يعطّل تجربة المستخدم أبداً
  }
}
