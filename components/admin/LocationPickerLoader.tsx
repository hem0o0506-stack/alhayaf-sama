'use client';

import dynamic from 'next/dynamic';

const LocationPicker = dynamic(() => import('@/components/admin/LocationPicker'), {
  ssr: false,
  loading: () => (
    <div className="flex h-72 items-center justify-center rounded-xl border border-white/10 bg-surface-light">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-gold/20 border-t-brand-gold" />
    </div>
  ),
});

export default LocationPicker;
