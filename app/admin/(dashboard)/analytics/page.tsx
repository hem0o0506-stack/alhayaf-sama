import { createClient } from '@/lib/supabase/server';
import AnalyticsDashboard from '@/components/admin/AnalyticsDashboard';

export const dynamic = 'force-dynamic';

function dateStr(daysAgo: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export default async function AnalyticsPage() {
  const supabase = createClient();

  // نجلب زيارات آخر 90 يوماً ونحسب منها كل الإحصائيات
  const { data: views } = await supabase
    .from('page_views')
    .select('visitor_hash, view_date, property_id')
    .gte('view_date', dateStr(90));

  const rows = views ?? [];

  // التمييز بين "الزوار" (بصمات فريدة) و"الزيارات" (كل السجلات)
  const byDate = new Map<string, { visitors: Set<string>; views: number }>();
  for (const row of rows) {
    const entry = byDate.get(row.view_date) ?? { visitors: new Set<string>(), views: 0 };
    entry.visitors.add(row.visitor_hash);
    entry.views += 1;
    byDate.set(row.view_date, entry);
  }

  // بناء سلسلة يومية متصلة (بما فيها الأيام بدون زيارات)
  const dailyStats: { date: string; visitors: number; views: number }[] = [];
  for (let i = 89; i >= 0; i--) {
    const date = dateStr(i);
    const entry = byDate.get(date);
    dailyStats.push({
      date,
      visitors: entry ? entry.visitors.size : 0,
      views: entry ? entry.views : 0,
    });
  }

  const today = dateStr(0);
  const yesterday = dateStr(1);

  const uniqueInRange = (fromDaysAgo: number) => {
    const from = dateStr(fromDaysAgo);
    const set = new Set<string>();
    for (const row of rows) {
      if (row.view_date >= from) set.add(row.visitor_hash);
    }
    return set.size;
  };

  const summary = {
    today: byDate.get(today)?.visitors.size ?? 0,
    yesterday: byDate.get(yesterday)?.visitors.size ?? 0,
    week: uniqueInRange(7),
    month: uniqueInRange(30),
  };

  const { data: topProperties } = await supabase
    .from('properties')
    .select('id, title, view_count')
    .order('view_count', { ascending: false })
    .limit(10);

  return (
    <AnalyticsDashboard
      summary={summary}
      dailyStats={dailyStats}
      topProperties={(topProperties ?? []).filter((p) => p.view_count > 0)}
    />
  );
}
