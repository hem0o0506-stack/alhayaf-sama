import { createClient } from '@/lib/supabase/server';
import PropertyCard from '@/components/properties/PropertyCard';
import AnimatedSection from '@/components/ui/AnimatedSection';
import type { Property } from '@/types/database.types';

export default async function SimilarProperties({
  current,
  newBadgeDays,
}: {
  current: Property;
  newBadgeDays?: number;
}) {
  const supabase = createClient();

  let query = supabase
    .from('properties')
    .select('*, property_images(*)')
    .eq('is_published', true)
    .neq('id', current.id)
    .limit(4);

  // نبحث أولاً بنفس المدينة والنوع والغرض؛ إن لم نجد، نوسّع تدريجياً
  if (current.city) query = query.eq('city', current.city);
  if (current.property_type) query = query.eq('property_type', current.property_type);

  const { data: similar } = await query;

  if (!similar || similar.length === 0) return null;

  return (
    <section className="mt-16">
      <AnimatedSection className="mb-6">
        <h2 className="text-xl font-extrabold">
          عقارات قد <span className="gold-text-gradient">تهمك</span>
        </h2>
      </AnimatedSection>
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {similar.map((property, i) => (
          <AnimatedSection key={property.id} delay={i * 0.06}>
            <PropertyCard property={property as any} newBadgeDays={newBadgeDays} />
          </AnimatedSection>
        ))}
      </div>
    </section>
  );
}
