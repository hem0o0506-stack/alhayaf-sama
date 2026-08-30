'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { STREET_DIRECTIONS } from '@/lib/constants';
import type { Street } from '@/types/database.types';

export default function StreetsEditor({
  initialStreets = [],
}: {
  initialStreets?: Street[];
}) {
  const [streets, setStreets] = useState<Street[]>(initialStreets);

  function addStreet() {
    setStreets([...streets, { direction: 'شمالي', width: null }]);
  }

  function updateStreet(index: number, field: keyof Street, value: string) {
    setStreets((prev) =>
      prev.map((s, i) =>
        i === index
          ? { ...s, [field]: field === 'width' ? (value ? Number(value) : null) : value }
          : s
      )
    );
  }

  function removeStreet(index: number) {
    setStreets((prev) => prev.filter((_, i) => i !== index));
  }

  const inputClass =
    'w-full rounded-lg border border-white/10 bg-brand-black-light px-3 py-2 text-sm outline-none focus:border-brand-gold';

  return (
    <div>
      {/* تُرسل الشوارع كـ JSON مع النموذج */}
      <input type="hidden" name="streets" value={JSON.stringify(streets)} />

      {streets.length > 0 && (
        <div className="mb-3 space-y-3">
          {streets.map((street, i) => (
            <div key={i} className="flex flex-wrap items-end gap-3">
              <div className="min-w-[110px] flex-1">
                <label className="mb-1 block text-xs text-white/60">
                  الشارع {i + 1} — الاتجاه
                </label>
                <select
                  value={street.direction}
                  onChange={(e) => updateStreet(i, 'direction', e.target.value)}
                  className={inputClass}
                >
                  {STREET_DIRECTIONS.map((dir) => (
                    <option key={dir} value={dir}>
                      {dir}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-[110px] flex-1">
                <label className="mb-1 block text-xs text-white/60">العرض (متر)</label>
                <input
                  type="number"
                  value={street.width ?? ''}
                  onChange={(e) => updateStreet(i, 'width', e.target.value)}
                  placeholder="20"
                  className={inputClass}
                />
              </div>
              <button
                type="button"
                onClick={() => removeStreet(i)}
                className="mb-1 rounded-lg p-2 text-red-400 hover:bg-red-400/10"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={addStreet}
        className="flex items-center gap-2 rounded-lg border border-dashed border-white/20 px-4 py-2 text-sm text-white/60 hover:border-brand-gold hover:text-brand-gold"
      >
        <Plus size={16} />
        إضافة شارع
      </button>
    </div>
  );
}
