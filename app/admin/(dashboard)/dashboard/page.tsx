import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import {
  Building2,
  Star,
  Tag,
  Users,
  CheckCircle2,
  Clock,
  Ban,
  Eye,
} from 'lucide-react';

export const dynamic = 'force-dynamic';

function dateStr(daysAgo: number) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

export default async function AdminDashboardPage() {
  const supabase = createClient();

  const countBy = async (filter?: { field: string; value: any }) => {
    let q = supabase.from('properties').select('*', { count: 'exact', head: true });
    if (filter) q = q.eq(filter.field, filter.value);
    const { count } = await q;
    return count ?? 0;
  };

  const [
    total,
    available,
    sold,
    rented,
    reserved,
    featured,
    offersCount,
    { data: views },
    { data: recent },
    { data: topViewed },
  ] = await Promise.all([
    countBy(),
    countBy({ field: 'status', value: 'available' }),
    countBy({ field: 'status', value: 'sold' }),
    countBy({ field: 'status', value: 'rented' }),
    countBy({ field: 'status', value: 'reserved' }),
    countBy({ field: 'is_featured', value: true }),
    supabase.from('offers').select('*', { count: 'exact', head: true }).then((r) => r.count ?? 0),
    supabase.from('page_views').select('visitor_hash, view_date').gte('view_date', dateStr(30)),
    supabase.from('properties').select('id, title, created_at').order('created_at', { ascending: false }).limit(5),
    supabase.from('properties').select('id, title, view_count').order('view_count', { ascending: false }).limit(5),
  ]);

  const rows = views ?? [];
  const uniqueIn = (from: string) => {
    const set = new Set<string>();
    for (const r of rows) if (r.view_date >= from) set.add(r.visitor_hash);
    return set.size;
  };

  const propertyStats = [
    { label: 'إجمالي العقارات', value: total, icon: Building2 },
    { label: 'المتاحة', value: available, icon: CheckCircle2 },
    { label: 'المباعة', value: sold, icon: CheckCircle2 },
    { label: 'المؤجرة', value: rented, icon: CheckCircle2 },
    { label: 'المحجوزة', value: reserved, icon: Clock },
    { label: 'المميزة', value: featured, icon: Star },
    { label: 'العروض', value: offersCount, icon: Tag },
  ];

  const visitorStats = [
    { label: 'زوار اليوم', value: uniqueIn(dateStr(0)), icon: Users },
    { label: 'زوار هذا الأسبوع', value: uniqueIn(dateStr(7)), icon: Users },
    { label: 'زوار هذا الشهر', value: uniqueIn(dateStr(30)), icon: Eye },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-extrabold text-white">نظرة عامة</h1>

      <h2 className="mb-3 text-sm font-bold text-white/50">العقارات</h2>
      <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-4 lg:grid-cols-7">
        {propertyStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card-base p-4 text-center">
              <Icon className="mx-auto mb-2 text-gold-accent" size={20} />
              <p className="text-xl font-extrabold text-white">{stat.value}</p>
              <p className="mt-0.5 text-xs text-white/50">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <h2 className="mb-3 text-sm font-bold text-white/50">الزوار</h2>
      <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-3">
        {visitorStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="card-base flex items-center gap-4 p-5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-gold/10 text-gold-accent">
                <Icon size={20} />
              </span>
              <div>
                <p className="text-2xl font-extrabold text-white">{stat.value}</p>
                <p className="text-xs text-white/50">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card-base p-6">
          <h2 className="mb-4 font-bold text-gold-accent">أحدث العقارات المضافة</h2>
          {recent && recent.length > 0 ? (
            <div className="space-y-2">
              {recent.map((p) => (
                <Link
                  key={p.id}
                  href={`/admin/properties/${p.id}/edit`}
                  className="block truncate rounded-lg px-3 py-2 text-sm text-white/80 hover:bg-white/5 hover:text-gold-accent"
                >
                  {p.title}
                </Link>
              ))}
            </div>
          ) : (
            <p className="text-sm text-white/40">لا توجد عقارات بعد.</p>
          )}
        </div>

        <div className="card-base p-6">
          <h2 className="mb-4 font-bold text-gold-accent">أكثر العقارات مشاهدة</h2>
          {topViewed && topViewed.filter((p) => p.view_count > 0).length > 0 ? (
            <div className="space-y-2">
              {topViewed
                .filter((p) => p.view_count > 0)
                .map((p) => (
                  <div key={p.id} className="flex items-center gap-2 px-3 py-2 text-sm">
                    <span className="flex-1 truncate text-white/80">{p.title}</span>
                    <span className="shrink-0 font-bold text-gold-accent">
                      {p.view_count}
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-sm text-white/40">لا توجد مشاهدات بعد.</p>
          )}
        </div>
      </div>
    </div>
  );
}
