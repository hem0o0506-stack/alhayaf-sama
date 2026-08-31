'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import {
  togglePropertyField,
  deleteProperty,
} from '@/app/admin/(dashboard)/properties/actions';
import type { Property } from '@/types/database.types';

export default function PropertyRowActions({
  property,
  field,
}: {
  property: Property;
  field: 'is_featured' | 'is_published' | 'row_actions';
}) {
  const [isPending, startTransition] = useTransition();
  const [featured, setFeatured] = useState(property.is_featured);
  const [published, setPublished] = useState(property.is_published);

  if (field === 'row_actions') {
    return (
      <div className="flex items-center gap-3">
        <Link
          href={`/admin/properties/${property.id}/edit`}
          className="text-white/60 hover:text-gold-accent"
        >
          <Pencil size={16} />
        </Link>
        <button
          disabled={isPending}
          onClick={() => {
            if (!confirm('هل أنت متأكد من حذف هذا العقار؟')) return;
            startTransition(() => {
              deleteProperty(property.id);
            });
          }}
          className="text-white/60 hover:text-red-400"
        >
          <Trash2 size={16} />
        </button>
      </div>
    );
  }

  const checked = field === 'is_featured' ? featured : published;

  return (
    <button
      disabled={isPending}
      onClick={() => {
        const newValue = !checked;
        if (field === 'is_featured') setFeatured(newValue);
        else setPublished(newValue);
        startTransition(() => {
          togglePropertyField(property.id, field, newValue);
        });
      }}
      className={`relative h-6 w-11 rounded-full transition-colors ${
        checked ? 'bg-brand-gold' : 'bg-white/15'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
          checked ? 'translate-x-[-1.375rem]' : 'translate-x-[-0.125rem]'
        } right-0.5`}
      />
    </button>
  );
}
