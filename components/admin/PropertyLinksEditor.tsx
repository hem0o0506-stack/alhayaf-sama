'use client';

import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { LINK_ICONS } from '@/lib/constants';
import type { PropertyLink } from '@/types/database.types';

interface EditableLink {
  label: string;
  icon_key: string;
  url: string;
}

export default function PropertyLinksEditor({
  initialLinks = [],
}: {
  initialLinks?: PropertyLink[];
}) {
  const [links, setLinks] = useState<EditableLink[]>(
    initialLinks.map((l) => ({ label: l.label, icon_key: l.icon_key, url: l.url }))
  );

  function addLink() {
    setLinks([...links, { label: '', icon_key: 'Link2', url: '' }]);
  }

  function updateLink(index: number, field: keyof EditableLink, value: string) {
    setLinks((prev) =>
      prev.map((l, i) => (i === index ? { ...l, [field]: value } : l))
    );
  }

  function removeLink(index: number) {
    setLinks((prev) => prev.filter((_, i) => i !== index));
  }

  const inputClass =
    'w-full rounded-lg border border-white/10 bg-brand-black-light px-3 py-2 text-sm outline-none focus:border-brand-gold';

  return (
    <div>
      <input type="hidden" name="custom_links" value={JSON.stringify(links)} />

      <p className="mb-3 text-xs text-white/40">
        الرابط يظهر للمستخدم كأيقونة مع الاسم فقط — لا يظهر عنوان URL الطويل.
      </p>

      {links.length > 0 && (
        <div className="mb-3 space-y-4">
          {links.map((link, i) => (
            <div key={i} className="rounded-lg border border-white/10 p-3">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs text-white/50">الرابط {i + 1}</span>
                <button
                  type="button"
                  onClick={() => removeLink(i)}
                  className="text-red-400 hover:text-red-300"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <div className="grid gap-2 md:grid-cols-3">
                <input
                  value={link.label}
                  onChange={(e) => updateLink(i, 'label', e.target.value)}
                  placeholder="الاسم (مثال: موقع العقار)"
                  className={inputClass}
                />
                <select
                  value={link.icon_key}
                  onChange={(e) => updateLink(i, 'icon_key', e.target.value)}
                  className={inputClass}
                >
                  {LINK_ICONS.map((icon) => (
                    <option key={icon.value} value={icon.value}>
                      {icon.label}
                    </option>
                  ))}
                </select>
                <input
                  value={link.url}
                  onChange={(e) => updateLink(i, 'url', e.target.value)}
                  placeholder="https://..."
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={addLink}
        className="flex items-center gap-2 rounded-lg border border-dashed border-white/20 px-4 py-2 text-sm text-white/60 hover:border-brand-gold hover:text-brand-gold"
      >
        <Plus size={16} />
        إضافة رابط
      </button>
    </div>
  );
}
