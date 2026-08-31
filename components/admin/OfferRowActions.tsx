'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { Pencil, Trash2 } from 'lucide-react';
import { deleteOffer, toggleOfferActive } from '@/app/admin/(dashboard)/offers/actions';
import type { Offer } from '@/types/database.types';

export default function OfferRowActions({ offer }: { offer: Offer }) {
  const [isPending, startTransition] = useTransition();
  const [active, setActive] = useState(offer.is_active);

  return (
    <div className="flex items-center gap-4">
      <button
        disabled={isPending}
        onClick={() => {
          const newValue = !active;
          setActive(newValue);
          startTransition(() => {
            toggleOfferActive(offer.id, newValue);
          });
        }}
        className={`relative h-6 w-11 rounded-full transition-colors ${
          active ? 'bg-brand-gold' : 'bg-white/15'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
            active ? 'translate-x-[-1.375rem]' : 'translate-x-[-0.125rem]'
          } right-0.5`}
        />
      </button>
      <Link href={`/admin/offers/${offer.id}/edit`} className="text-white/60 hover:text-gold-accent">
        <Pencil size={16} />
      </Link>
      <button
        disabled={isPending}
        onClick={() => {
          if (!confirm('هل أنت متأكد من حذف هذا العرض؟')) return;
          startTransition(() => {
            deleteOffer(offer.id);
          });
        }}
        className="text-white/60 hover:text-red-400"
      >
        <Trash2 size={16} />
      </button>
    </div>
  );
}
