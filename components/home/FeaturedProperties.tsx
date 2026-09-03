import Link from 'next/link';
import AnimatedSection from '@/components/ui/AnimatedSection';
import PropertyCard from '@/components/properties/PropertyCard';
import type { PropertyWithImages } from '@/types/database.types';

export default function FeaturedProperties({
  properties,
  title,
  subtitle,
  newBadgeDays,
}: {
  properties: PropertyWithImages[];
  title?: string;
  subtitle?: string;
  newBadgeDays?: number;
}) {
  if (!properties || properties.length === 0) return null;

  return (
    <section className="section-padding mx-auto max-w-7xl">
      <AnimatedSection className="mb-10 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-extrabold md:text-3xl">
            {title ? (
              title
            ) : (
              <>
                العقارات <span className="gold-text-gradient">المميزة</span>
              </>
            )}
          </h2>
          <p className="mt-2 text-white/60">{subtitle || 'أفضل ما لدينا حالياً'}</p>
        </div>
        <Link href="/properties" className="hidden text-sm text-gold-accent hover:underline md:block">
          عرض الكل ←
        </Link>
      </AnimatedSection>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {properties.map((property, i) => (
          <AnimatedSection key={property.id} delay={i * 0.08}>
            <PropertyCard property={property} newBadgeDays={newBadgeDays} />
          </AnimatedSection>
        ))}
      </div>
    </section>
  );
}
