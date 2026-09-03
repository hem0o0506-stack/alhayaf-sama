'use client';

import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import Link from 'next/link';
import Image from 'next/image';
import 'leaflet/dist/leaflet.css';
import { formatPriceDisplay } from '@/lib/utils';
import { STATUS_CONFIG } from '@/components/properties/StatusOverlay';
import type { PropertyWithImages } from '@/types/database.types';

// أيقونة العلامة الذهبية المخصصة (بدل الأيقونة الافتراضية المكسورة في Next.js)
const goldIcon = L.divIcon({
  className: '',
  html: `<div style="background:#D4AF37;width:16px;height:16px;border-radius:50%;border:3px solid #0F1B2D;box-shadow:0 0 8px rgba(212,175,55,0.8)"></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8],
});

export default function PropertiesMap({
  properties,
}: {
  properties: PropertyWithImages[];
}) {
  const located = properties.filter((p) => p.latitude && p.longitude);

  useEffect(() => {
    // إصلاح مسارات أيقونات Leaflet الافتراضية داخل بيئة Next.js
    delete (L.Icon.Default.prototype as any)._getIconUrl;
  }, []);

  if (located.length === 0) {
    return (
      <div className="flex h-[60vh] items-center justify-center rounded-2xl border border-white/10 bg-surface-light text-center text-white/40">
        لا توجد عقارات بمواقع جغرافية محددة حالياً لعرضها على الخريطة.
      </div>
    );
  }

  const center: [number, number] = [
    located.reduce((sum, p) => sum + Number(p.latitude), 0) / located.length,
    located.reduce((sum, p) => sum + Number(p.longitude), 0) / located.length,
  ];

  return (
    <div className="h-[60vh] overflow-hidden rounded-2xl border border-white/10">
      <MapContainer
        center={center}
        zoom={11}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {located.map((property) => {
          const cover =
            property.property_images?.find((i) => i.is_cover) ??
            property.property_images?.[0];
          const { main: price } = formatPriceDisplay(property);
          return (
            <Marker
              key={property.id}
              position={[Number(property.latitude), Number(property.longitude)]}
              icon={goldIcon}
            >
              <Popup>
                <div style={{ width: 180, direction: 'rtl', fontFamily: 'inherit' }}>
                  {cover && (
                    <div style={{ position: 'relative', width: '100%', height: 100 }}>
                      <Image
                        src={cover.image_url}
                        alt={property.title}
                        fill
                        sizes="180px"
                        style={{ objectFit: 'cover', borderRadius: 6 }}
                      />
                    </div>
                  )}
                  <p style={{ fontWeight: 700, marginTop: 6, fontSize: 13 }}>
                    {property.title}
                  </p>
                  {price && (
                    <p style={{ color: '#A8842A', fontWeight: 700, fontSize: 13 }}>
                      {price}
                    </p>
                  )}
                  <p style={{ fontSize: 11, color: '#666' }}>
                    {STATUS_CONFIG[property.status]?.label}
                  </p>
                  <Link
                    href={`/properties/${property.id}`}
                    style={{
                      display: 'block',
                      marginTop: 6,
                      fontSize: 12,
                      fontWeight: 700,
                      color: '#A8842A',
                    }}
                  >
                    عرض التفاصيل ←
                  </Link>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
