'use client';

import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, BedDouble, Bath, Ruler } from 'lucide-react';
import { formatPrice, statusLabel } from '@/lib/utils';
import type { PropertyWithImages } from '@/types/database.types';

const statusColors: Record<string, string> = {
  for_sale: 'bg-brand-gold text-brand-black',
  for_rent: 'bg-blue-400 text-brand-black',
  sold: 'bg-white/20 text-white',
  rented: 'bg-white/20 text-white',
};

export default function PropertyCard({
  property,
}: {
  property: PropertyWithImages;
}) {
  const cover =
    property.property_images?.find((i) => i.is_cover) ??
    property.property_images?.[0];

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
              className="object-cover transition-transform duration-500 group-hover:scale-110"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-brand-black-light text-white/30">
              لا توجد صورة
            </div>
          )}
          <span
            className={`absolute top-3 right-3 rounded-full px-3 py-1 text-xs font-bold ${
              statusColors[property.status] ?? 'bg-white/20'
            }`}
          >
            {statusLabel(property.status)}
          </span>
        </div>

        <div className="p-4">
          <h3 className="truncate font-bold text-white group-hover:text-brand-gold">
            {property.title}
          </h3>
          <p className="mt-1 flex items-center gap-1 text-sm text-white/50">
            <MapPin size={14} />
            {property.district}، {property.city}
          </p>

          <div className="mt-3 flex items-center gap-4 text-xs text-white/60">
            {property.area_sqm && (
              <span className="flex items-center gap-1">
                <Ruler size={14} /> {property.area_sqm} م²
              </span>
            )}
            {property.bedrooms != null && (
              <span className="flex items-center gap-1">
                <BedDouble size={14} /> {property.bedrooms}
              </span>
            )}
            {property.bathrooms != null && (
              <span className="flex items-center gap-1">
                <Bath size={14} /> {property.bathrooms}
              </span>
            )}
          </div>

          <p className="mt-3 text-lg font-extrabold text-brand-gold">
            {formatPrice(property.price)}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
