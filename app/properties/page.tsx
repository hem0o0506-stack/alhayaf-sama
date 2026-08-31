import { createClient } from '@/lib/supabase/server';
import PropertyFilters from '@/components/properties/PropertyFilters';
import PropertiesViewToggle from '@/components/properties/PropertiesViewToggle';
import AnimatedSection from '@/components/ui/AnimatedSection';
import PageViewTracker from '@/components/shared/PageViewTracker';

export const revalidate = 30;

const PAGE_SIZE = 12;

interface SearchParams {
  q?: string;
  purpose?: string;
  type?: string;
  category?: string;
  district?: string;
  min_price?: string;
  max_price?: string;
  area?: string;
  page?: string;
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = createClient();
  const page = Math.max(1, Number(searchParams.page ?? 1));
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  let query = supabase
    .from('properties')
    .select('*, property_images(*)', { count: 'exact' })
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (searchParams.purpose) query = query.eq('purpose', searchParams.purpose);
  if (searchParams.category) query = query.eq('category', searchParams.category);
  if (searchParams.type) query = query.ilike('property_type', `%${searchParams.type}%`);
  if (searchParams.district) query = query.ilike('district', `%${searchParams.district}%`);
  if (searchParams.min_price) query = query.gte('price', Number(searchParams.min_price));
  if (searchParams.max_price) query = query.lte('price', Number(searchParams.max_price));
  if (searchParams.area) query = query.gte('area_sqm', Number(searchParams.area));
  if (searchParams.q) {
    query = query.or(
      `city.ilike.%${searchParams.q}%,district.ilike.%${searchParams.q}%,title.ilike.%${searchParams.q}%`
    );
  }

  // نجلب كل العقارات المطابقة (بدون Pagination) لعرضها على الخريطة بدقة،
  // مع تطبيق Pagination الفعلي على عرض القائمة فقط لتحسين الأداء
  const { data: allMatching } = await query;
  const total = allMatching?.length ?? 0;
  const pageItems = (allMatching ?? []).slice(from, to + 1);
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="section-padding mx-auto max-w-7xl">
      <PageViewTracker path="/properties" />

      <AnimatedSection className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold">
          جميع <span className="gold-text-gradient">العقارات</span>
        </h1>
      </AnimatedSection>

      <PropertyFilters />

      <PropertiesViewToggle properties={(pageItems ?? []) as any} />

      {totalPages > 1 && (
        <div className="mt-10 flex justify-center gap-2">
          {Array.from({ length: totalPages }).map((_, i) => {
            const p = i + 1;
            const params = new URLSearchParams(searchParams as any);
            params.set('page', String(p));
            return (
              <a
                key={p}
                href={`/properties?${params.toString()}`}
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                  p === page
                    ? 'bg-brand-gold text-brand-black'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                {p}
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
