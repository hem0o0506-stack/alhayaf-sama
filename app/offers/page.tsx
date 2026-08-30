import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import AnimatedSection from '@/components/ui/AnimatedSection';

export const revalidate = 30;

export default async function OffersPage() {
  const supabase = createClient();
  const { data: offers } = await supabase
    .from('offers')
    .select('*')
    .eq('is_active', true)
    .order('sort_order');

  return (
    <div className="section-padding mx-auto max-w-6xl">
      <AnimatedSection className="mb-10 text-center">
        <h1 className="text-3xl font-extrabold">
          <span className="gold-text-gradient">العروض</span> الحالية
        </h1>
      </AnimatedSection>

      {offers && offers.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {offers.map((offer, i) => (
            <AnimatedSection key={offer.id} delay={i * 0.08}>
              <div className="card-base overflow-hidden hover:border-brand-gold/40 hover:shadow-glow">
                {offer.video_url ? (
                  <video
                    src={offer.video_url}
                    controls
                    className="aspect-video w-full object-cover"
                  />
                ) : offer.image_url ? (
                  <div className="relative aspect-video">
                    <Image
                      src={offer.image_url}
                      alt={offer.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                ) : null}
                <div className="p-5">
                  <h2 className="text-lg font-bold text-brand-gold">
                    {offer.title}
                  </h2>
                  {offer.description && (
                    <p className="mt-2 text-white/70">{offer.description}</p>
                  )}
                  {offer.external_url && (
                    <Link
                      href={offer.external_url}
                      target="_blank"
                      className="btn-outline mt-4 inline-flex"
                    >
                      اكتشف المزيد
                    </Link>
                  )}
                </div>
              </div>
            </AnimatedSection>
          ))}
        </div>
      ) : (
        <p className="py-20 text-center text-white/50">
          لا توجد عروض متاحة حالياً.
        </p>
      )}
    </div>
  );
}
