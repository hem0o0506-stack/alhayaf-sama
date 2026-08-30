import Image from 'next/image';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import AnimatedSection from '@/components/ui/AnimatedSection';
import { formatPrice } from '@/lib/utils';

export const revalidate = 30;

export default async function OffersPage() {
  const supabase = createClient();

  const [{ data: offers }, { data: introBlock }] = await Promise.all([
    supabase.from('offers').select('*').eq('is_active', true).order('sort_order'),
    supabase
      .from('content_blocks')
      .select('*')
      .eq('placement', 'offers')
      .eq('is_active', true)
      .order('sort_order')
      .limit(1)
      .maybeSingle(),
  ]);

  return (
    <div className="section-padding mx-auto max-w-6xl">
      <AnimatedSection className="mb-10 text-center">
        <h1 className="text-3xl font-extrabold">
          <span className="gold-text-gradient">العروض</span> الحالية
        </h1>
        {introBlock?.body && (
          <p className="mx-auto mt-4 max-w-2xl text-white/60">{introBlock.body}</p>
        )}
      </AnimatedSection>

      {offers && offers.length > 0 ? (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {offers.map((offer, i) => (
            <AnimatedSection key={offer.id} delay={i * 0.08}>
              <Link
                href={`/offers/${offer.id}`}
                className="card-base group block overflow-hidden hover:border-brand-gold/40 hover:shadow-glow"
              >
                {offer.image_url ? (
                  <div className="relative aspect-video overflow-hidden">
                    <Image
                      src={offer.image_url}
                      alt={offer.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 50vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                ) : offer.video_url ? (
                  <video
                    src={offer.video_url}
                    muted
                    className="aspect-video w-full object-cover"
                  />
                ) : null}
                <div className="p-5">
                  <h2 className="text-lg font-bold text-brand-gold group-hover:underline">
                    {offer.title}
                  </h2>
                  {offer.price && (
                    <p className="mt-1 font-extrabold text-white">
                      {formatPrice(offer.price)}
                    </p>
                  )}
                  {offer.description && (
                    <p className="mt-2 line-clamp-2 text-white/70">{offer.description}</p>
                  )}
                  <span className="mt-4 inline-block text-sm text-brand-gold">
                    عرض التفاصيل ←
                  </span>
                </div>
              </Link>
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
