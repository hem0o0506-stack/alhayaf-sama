import { createClient } from '@/lib/supabase/server';
import PropertyFilters from '@/components/properties/PropertyFilters';
import PropertyCard from '@/components/properties/PropertyCard';
import AnimatedSection from '@/components/ui/AnimatedSection';

export const revalidate = 30;

interface SearchParams {
  q?: string;
  purpose?: string;
  type?: string;
  district?: string;
  min_price?: string;
  max_price?: string;
  area?: string;
}

export default async function PropertiesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const supabase = createClient();

  let query = supabase
    .from('properties')
    .select('*, property_images(*)')
    .eq('is_published', true)
    .order('created_at', { ascending: false });

  if (searchParams.purpose) {
    query = query.eq('purpose', searchParams.purpose);
  }
  if (searchParams.type) {
    query = query.ilike('property_type', `%${searchParams.type}%`);
  }
  if (searchParams.district) {
    query = query.ilike('district', `%${searchParams.district}%`);
  }
  if (searchParams.min_price) {
    query = query.gte('price', Number(searchParams.min_price));
  }
  if (searchParams.max_price) {
    query = query.lte('price', Number(searchParams.max_price));
  }
  if (searchParams.area) {
    query = query.gte('area_sqm', Number(searchParams.area));
  }
  if (searchParams.q) {
    query = query.or(
      `city.ilike.%${searchParams.q}%,district.ilike.%${searchParams.q}%,title.ilike.%${searchParams.q}%`
    );
  }

  const { data: properties } = await query;

  return (
    <div className="section-padding mx-auto max-w-7xl">
      <AnimatedSection className="mb-8 text-center">
        <h1 className="text-3xl font-extrabold">
          جميع <span className="gold-text-gradient">العقارات</span>
        </h1>
      </AnimatedSection>

      <PropertyFilters />

      {properties && properties.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {properties.map((property, i) => (
            <AnimatedSection key={property.id} delay={Math.min(i * 0.05, 0.4)}>
              <PropertyCard property={property as any} />
            </AnimatedSection>
          ))}
        </div>
      ) : (
        <div className="py-20 text-center text-white/50">
          لا توجد عقارات مطابقة لبحثك حالياً.
        </div>
      )}
    </div>
  );
}
