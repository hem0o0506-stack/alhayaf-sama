import { createClient } from '@/lib/supabase/server';

/** يقرأ عدد الأيام التي تبقى خلالها علامة "جديد" ظاهرة على العقار، من
 * الإعدادات (قابلة للتعديل من لوحة التحكم). الافتراضي 14 يوماً إن لم
 * يُحدَّد الأدمن قيمة مختلفة بعد. */
export async function getNewBadgeDays(): Promise<number> {
  const supabase = createClient();
  const { data } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', 'new_badge_days')
    .maybeSingle();
  const parsed = Number(data?.value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 14;
}
