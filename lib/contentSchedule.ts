import type { ContentBlock } from '@/types/database.types';

/**
 * يحسب التاريخ/اليوم/الوقت الحالي بتوقيت السعودية (Asia/Riyadh) بغض النظر
 * عن المنطقة الزمنية للسيرفر الفعلي الذي يشغّل الكود — هذا مهم لأن سيرفرات
 * الاستضافة السحابية عادة تعمل بتوقيت UTC، وجدولة الأدمن مبنية على توقيته
 * المحلي (السعودية لا تُطبّق التوقيت الصيفي، فالفارق دائماً +3 ثابت).
 */
function getRiyadhParts() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' }); // YYYY-MM-DD
  const timeStr = now
    .toLocaleTimeString('en-GB', { timeZone: 'Asia/Riyadh', hour12: false })
    .slice(0, 5); // HH:MM
  const weekdayShort = now.toLocaleDateString('en-US', {
    timeZone: 'Asia/Riyadh',
    weekday: 'short',
  });
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };
  return { dateStr, timeStr, weekday: weekdayMap[weekdayShort] ?? 0 };
}

/**
 * يحدد ما إذا كان عنصر المحتوى يجب أن يظهر الآن، بناءً على كل شروط
 * الجدولة الاختيارية (فترة تاريخية، أيام أسبوع، نطاق ساعات). أي شرط غير
 * محدد (null/فارغ) يُعتبر "بدون قيد" على ذلك البُعد تحديداً.
 */
export function isContentBlockVisibleNow(block: Pick<
  ContentBlock,
  'is_active' | 'start_date' | 'end_date' | 'days_of_week' | 'start_time' | 'end_time'
>): boolean {
  if (!block.is_active) return false;

  const { dateStr, timeStr, weekday } = getRiyadhParts();

  if (block.start_date && dateStr < block.start_date) return false;
  if (block.end_date && dateStr > block.end_date) return false;

  if (block.days_of_week && block.days_of_week.length > 0) {
    if (!block.days_of_week.includes(weekday)) return false;
  }

  if (block.start_time && timeStr < block.start_time.slice(0, 5)) return false;
  if (block.end_time && timeStr > block.end_time.slice(0, 5)) return false;

  return true;
}
