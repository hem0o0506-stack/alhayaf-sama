'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { LayoutGrid, MapPin } from 'lucide-react';
import PropertyCard from '@/components/properties/PropertyCard';
import type { PropertyWithImages } from '@/types/database.types';

// تحميل الخريطة ديناميكياً بدون Server-Side Rendering لأن Leaflet يحتاج window/document
const PropertiesMap = dynamic(
  () => import('@/components/properties/PropertiesMap'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[60vh] items-center justify-center rounded-2xl border border-white/10 bg-surface-light">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-gold/20 border-t-brand-gold" />
      </div>
    ),
  }
);

export default function PropertiesViewToggle({
  properties,
  newBadgeDays,
}: {
  properties: PropertyWithImages[];
  newBadgeDays?: number;
}) {
  const [view, setView] = useState<'list' | 'map'>('list');

  return (
    <div>
      <div className="mb-6 flex justify-center gap-2">
        <button
          onClick={() => setView('list')}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            view === 'list'
              ? 'bg-brand-gold text-brand-black'
              : 'bg-white/5 text-white/60 hover:bg-white/10'
          }`}
        >
          <LayoutGrid size={16} />
          قائمة
        </button>
        <button
          onClick={() => setView('map')}
          className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
            view === 'map'
              ? 'bg-brand-gold text-brand-black'
              : 'bg-white/5 text-white/60 hover:bg-white/10'
          }`}
        >
          <MapPin size={16} />
          خريطة
        </button>
      </div>

      {view === 'list' ? (
        properties.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {properties.map((property) => (
              <PropertyCard key={property.id} property={property} newBadgeDays={newBadgeDays} />
            ))}
          </div>
        ) : (
          <div className="py-20 text-center text-white/50">
            لا توجد عقارات مطابقة لبحثك حالياً.
          </div>
        )
      ) : (
        <PropertiesMap properties={properties} />
      )}
    </div>
  );
}
