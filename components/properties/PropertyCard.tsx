'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, BedDouble, Bath, Ruler, Star } from 'lucide-react';
import { formatPriceDisplay } from '@/lib/utils';
import StatusOverlay, {
  STATUS_CONFIG,
  statusShowsOverlay,
} from '@/components/properties/StatusOverlay';
import type { PropertyWithImages } from '@/types/database.types';

const badgeColors: Record<string, string> = {
  for_sale: 'bg-brand-gold text-brand-black',
  for_rent: 'bg-blue-400 text-brand-black',
  available: 'bg-brand-gold text-brand-black',
};

export default function PropertyCard({
  property,
}: {
  property: PropertyWithImages;
}) {
  const cover =
    property.property_images?.find((i) => i.is_cover) ??
    property.property_images?.[0];

  const hasOverlay = statusShowsOverlay(property.status);
  const statusLabelText = STATUS_CONFIG[property.status]?.label;

  // بناء قائمة التفاصيل — الحقول الفارغة أو صفر لا تُدرج إطلاقاً
  const details: { icon: typeof Ruler; text: string }[] = [];
  if (property.area_sqm) {
    details.push({ icon: Ruler, text: `${property.area_sqm} م²` });
  }
  if (property.bedrooms) {
    details.push({ icon: BedDouble, text: `${property.bedrooms} غرف` });
  }
  if (property.bathrooms) {
    details.push({ icon: Bath, text: `${property.bathrooms} حمام` });
  }

  const locationText = [property.district, property.city]
    .filter(Boolean)
    .join('، ');

  const { main: priceMain, bid: priceBid } = formatPriceDisplay(property);

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="card-base group overflow-hidden hover:border-brand-gold/40 hover:shadow-glow"
    >
      <Link href={`/properties/${property.id}`}>
        <div className="relative aspect-[4/3] overflow-hidden">
          {cover ? (
            <Image
              src={cover.image_url}
              alt={property.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className={`object-cover transition-transform duration-500 ${
                hasOverlay ? 'scale-100' : 'group-hover:scale-110'
              }`}
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-brand-black-light text-white/30">
              لا توجد صورة
            </div>
          )}

          <StatusOverlay status={property.status} size="md" />

          {!hasOverlay && statusLabelText && (
            <span
              className={`absolute top-3 right-3 z-20 rounded-full px-3 py-1 text-xs font-bold ${
                badgeColors[property.status] ?? 'bg-white/20 text-white'
              }`}
            >
              {statusLabelText}
            </span>
          )}

          {property.is_featured && (
            <span className="absolute top-3 left-3 z-20 flex items-center gap-1 rounded-full bg-brand-gold px-2.5 py-1 text-xs font-bold text-brand-black">
              <Star size={12} fill="currentColor" />
              مميز
            </span>
          )}
        </div>

        <div className="p-4">
          <h3 className="truncate font-bold text-white group-hover:text-brand-gold">
            {property.title}
          </h3>

          {locationText && (
            <p className="mt-1 flex items-center gap-1 text-sm text-white/50">
              <MapPin size={14} />
              {locationText}
            </p>
          )}

          {details.length > 0 && (
            <div className="mt-3 flex items-center gap-4 text-xs text-white/60">
              {details.map((detail, i) => {
                const Icon = detail.icon;
                return (
                  <span key={i} className="flex items-center gap-1">
                    <Icon size={14} /> {detail.text}
                  </span>
                );
              })}
            </div>
          )}

          {priceMain && (
            <p className="mt-3 text-lg font-extrabold text-brand-gold">{priceMain}</p>
          )}
          {priceBid && (
            <p className="mt-1 text-xs font-semibold text-white/60">{priceBid}</p>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
