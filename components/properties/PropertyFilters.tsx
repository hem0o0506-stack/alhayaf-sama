'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import { PROPERTY_CATEGORIES } from '@/lib/constants';

export default function PropertyFilters() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showAdvanced, setShowAdvanced] = useState(false);

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/properties?${params.toString()}`);
  }

  return (
    <div className="card-base mb-8 p-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40"
          />
          <input
            type="text"
            placeholder="ابحث عن مدينة أو حي..."
            defaultValue={searchParams.get('q') ?? ''}
            onChange={(e) => updateParam('q', e.target.value)}
            className="w-full rounded-full border border-white/10 bg-surface py-2.5 pr-10 pl-4 text-sm text-white outline-none focus:border-brand-gold"
          />
        </div>

        <select
          defaultValue={searchParams.get('purpose') ?? ''}
          onChange={(e) => updateParam('purpose', e.target.value)}
          className="rounded-full border border-white/10 bg-surface px-4 py-2.5 text-sm outline-none focus:border-brand-gold"
        >
          <option value="">للبيع أو الإيجار</option>
          <option value="sale">للبيع</option>
          <option value="rent">للإيجار</option>
        </select>

        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="flex items-center gap-2 rounded-full border border-brand-gold/40 px-4 py-2.5 text-sm text-gold-accent"
        >
          <SlidersHorizontal size={16} />
          فلاتر متقدمة
        </button>
      </div>

      {showAdvanced && (
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-6">
          <select
            defaultValue={searchParams.get('category') ?? ''}
            onChange={(e) => updateParam('category', e.target.value)}
            className="rounded-lg border border-white/10 bg-surface px-3 py-2 text-sm outline-none focus:border-brand-gold"
          >
            <option value="">كل التصنيفات</option>
            {PROPERTY_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="نوع العقار"
            defaultValue={searchParams.get('type') ?? ''}
            onChange={(e) => updateParam('type', e.target.value)}
            className="rounded-lg border border-white/10 bg-surface px-3 py-2 text-sm outline-none focus:border-brand-gold"
          />
          <input
            type="number"
            placeholder="أقل سعر"
            defaultValue={searchParams.get('min_price') ?? ''}
            onChange={(e) => updateParam('min_price', e.target.value)}
            className="rounded-lg border border-white/10 bg-surface px-3 py-2 text-sm outline-none focus:border-brand-gold"
          />
          <input
            type="number"
            placeholder="أعلى سعر"
            defaultValue={searchParams.get('max_price') ?? ''}
            onChange={(e) => updateParam('max_price', e.target.value)}
            className="rounded-lg border border-white/10 bg-surface px-3 py-2 text-sm outline-none focus:border-brand-gold"
          />
          <input
            type="number"
            placeholder="المساحة (م²)"
            defaultValue={searchParams.get('area') ?? ''}
            onChange={(e) => updateParam('area', e.target.value)}
            className="rounded-lg border border-white/10 bg-surface px-3 py-2 text-sm outline-none focus:border-brand-gold"
          />
          <input
            type="text"
            placeholder="الحي"
            defaultValue={searchParams.get('district') ?? ''}
            onChange={(e) => updateParam('district', e.target.value)}
            className="rounded-lg border border-white/10 bg-surface px-3 py-2 text-sm outline-none focus:border-brand-gold"
          />
        </div>
      )}
    </div>
  );
}
