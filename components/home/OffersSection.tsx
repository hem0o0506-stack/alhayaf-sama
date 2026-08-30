'use client';

import Image from 'next/image';
import Link from 'next/link';
import AnimatedSection from '@/components/ui/AnimatedSection';
import { formatPrice } from '@/lib/utils';
import type { Offer } from '@/types/database.types';

export default function OffersSection({ offers }: { offers: Offer[] }) {
  if (!offers || offers.length === 0) return null;

  return (
    <section className="section-padding mx-auto max-w-7xl">
      <AnimatedSection className="mb-10">
        <h2 className="text-2xl font-extrabold md:text-3xl">
          العروض <span className="gold-text-gradient">الحالية</span>
        </h2>
      </AnimatedSection>

      <div className="flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4">
        {offers.map((offer, i) => (
          <AnimatedSection
            key={offer.id}
            delay={i * 0.08}
            className="w-[85%] shrink-0 snap-start sm:w-[45%] lg:w-[32%]"
          >
            <Link
              href={`/offers/${offer.id}`}
              className="card-base group relative block overflow-hidden hover:border-brand-gold/40 hover:shadow-glow"
            >
              <div className="relative aspect-video overflow-hidden">
                {offer.image_url ? (
                  <Image
                    src={offer.image_url}
                    alt={offer.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center bg-brand-black-light text-white/30">
                    عرض خاص
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-brand-black to-transparent" />
              </div>
              <div className="p-4">
                <h3 className="font-bold text-brand-gold group-hover:underline">
                  {offer.title}
                </h3>
                {offer.price && (
                  <p className="mt-1 font-bold text-white">{formatPrice(offer.price)}</p>
                )}
                {offer.description && (
                  <p className="mt-2 line-clamp-2 text-sm text-white/60">
                    {offer.description}
                  </p>
                )}
                <span className="mt-3 inline-block text-sm text-brand-gold">
                  عرض التفاصيل ←
                </span>
              </div>
            </Link>
          </AnimatedSection>
        ))}
      </div>
    </section>
  );
}
