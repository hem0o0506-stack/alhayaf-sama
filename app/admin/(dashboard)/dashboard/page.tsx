import { createClient } from '@/lib/supabase/server';
import { Building2, Star, Tag, FileText } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const supabase = createClient();

  const [
    { count: propertiesCount },
    { count: featuredCount },
    { count: offersCount },
    { count: contentCount },
  ] = await Promise.all([
    supabase.from('properties').select('*', { count: 'exact', head: true }),
    supabase
      .from('properties')
      .select('*', { count: 'exact', head: true })
      .eq('is_featured', true),
    supabase.from('offers').select('*', { count: 'exact', head: true }),
    supabase.from('content_blocks').select('*', { count: 'exact', head: true }),
  ]);

  const stats = [
    { label: 'إجمالي العقارات', value: propertiesCount ?? 0, icon: Building2 },
    { label: 'العقارات المميزة', value: featuredCount ?? 0, icon: Star },
    { label: 'العروض', value: offersCount ?? 0, icon: Tag },
    { label: 'عناصر المحتوى', value: contentCount ?? 0, icon: FileText },
  ];

  return (
    <div>
      <h1 className="mb-8 text-2xl font-extrabold text-white">نظرة عامة</h1>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="card-base flex items-center gap-4 p-6"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-gold/10 text-brand-gold">
                <Icon size={22} />
              </span>
              <div>
                <p className="text-2xl font-extrabold text-white">
                  {stat.value}
                </p>
                <p className="text-sm text-white/50">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
