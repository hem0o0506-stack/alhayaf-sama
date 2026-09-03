'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, BedDouble, Bath, Ruler, Star, Sparkles } from 'lucide-react';
import { formatPriceDisplay } from '@/lib/utils';
import StatusOverlay, {
  STATUS_CONFIG,
  statusShowsOverlay,
} from '@/components/properties/StatusOverlay';
import ShareButton from '@/components/shared/ShareButton';
import type { PropertyWithImages } from '@/types/database.types';

const badgeColors: Record<string, string> = {
  for_sale: 'bg-brand-gold text-brand-black',
  for_rent: 'bg-blue-400 text-brand-black',
  available: 'bg-brand-gold text-brand-black',
};

const CATEGORY_LABELS: Record<string, string> = {
  residential: 'سكني',
  commercial: 'تجاري',
  investment: 'استثماري',
};

function isNew(publishedAt: string | null, createdAt: string, days: number) {
  const ref = publishedAt ?? createdAt;
  if (!ref) return false;
  const elapsedDays = (Date.now() - new Date(ref).getTime()) / (1000 * 60 * 60 * 24);
  return elapsedDays <= days;
}

export default function PropertyCard({
  property,
  newBadgeDays = 14,
}: {
  property: PropertyWithImages;
  newBadgeDays?: number;
}) {
  const cover =
    property.property_images?.find((i) => i.is_cover) ??
    property.property_images?.[0];

  const hasOverlay = statusShowsOverlay(property.status);
  const statusLabelText = STATUS_CONFIG[property.status]?.label;
  const newBadge = isNew(property.published_at, property.created_at, newBadgeDays);

  const details: { icon: typeof Ruler; text: string }[] = [];
  if (property.area_sqm) details.push({ icon: Ruler, text: `${property.area_sqm} م²` });
  if (property.bedrooms) details.push({ icon: BedDouble, text: `${property.bedrooms} غرف` });
  if (property.bathrooms) details.push({ icon: Bath, text: `${property.bathrooms} حمام` });

  const locationText = [property.district, property.city].filter(Boolean).join('، ');
  const { main: priceMain, bid: priceBid } = formatPriceDisplay(property);

  const propertyUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/properties/${property.id}`
      : `/properties/${property.id}`;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.3 }}
      className="card-base group overflow-hidden hover:border-brand-gold/40 hover:shadow-glow"
    >
      <div className="relative aspect-[4/3] overflow-hidden">
        <Link href={`/properties/${property.id}`}>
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
            <div className="flex h-full items-center justify-center bg-surface-light text-white/30">
              لا توجد صورة
            </div>
          )}
        </Link>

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

        <div className="absolute top-3 left-3 z-20 flex flex-col gap-1.5">
          {property.is_featured && (
            <span className="flex items-center gap-1 rounded-full bg-brand-gold px-2.5 py-1 text-xs font-bold text-brand-black">
              <Star size={12} fill="currentColor" />
              مميز
            </span>
          )}
          {newBadge && (
            <span className="flex items-center gap-1 rounded-full border border-brand-gold bg-surface/90 px-2.5 py-1 text-xs font-bold text-gold-accent backdrop-blur-sm">
              <Sparkles size={12} />
              جديد
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3 z-20">
          <ShareButton
            title={property.title}
            price={priceMain}
            url={propertyUrl}
            propertyId={property.id}
          />
        </div>
      </div>

      <Link href={`/properties/${property.id}`}>
        <div className="p-4">
          <div className="mb-1 flex items-center gap-2">
            <h3 className="truncate font-bold text-white group-hover:text-gold-accent">
              {property.title}
            </h3>
          </div>

          {property.category && CATEGORY_LABELS[property.category] && (
            <span className="mb-1 inline-block text-[11px] font-semibold text-gold-accent/70">
              {CATEGORY_LABELS[property.category]}
            </span>
          )}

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
            <p className="mt-3 text-lg font-extrabold text-gold-accent">{priceMain}</p>
          )}
          {priceBid && <p className="mt-1 text-xs font-semibold text-white/60">{priceBid}</p>}
        </div>
      </Link>
    </motion.div>
  );
}
