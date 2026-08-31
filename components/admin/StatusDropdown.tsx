'use client';

import { useState, useTransition } from 'react';
import { Loader2, Check } from 'lucide-react';
import { updatePropertyStatus } from '@/app/admin/(dashboard)/properties/actions';
import { PROPERTY_STATUSES } from '@/lib/constants';

export default function StatusDropdown({
  propertyId,
  initialStatus,
}: {
  propertyId: string;
  initialStatus: string;
}) {
  const [status, setStatus] = useState(initialStatus);
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const newStatus = e.target.value;
    setStatus(newStatus);
    setSaved(false);
    startTransition(async () => {
      const result = await updatePropertyStatus(propertyId, newStatus);
      if (!result?.error) {
        setSaved(true);
        setTimeout(() => setSaved(false), 1500);
      }
    });
  }

  return (
    <div className="relative inline-flex items-center gap-2">
      <select
        value={status}
        onChange={handleChange}
        disabled={isPending}
        className="rounded-lg border border-white/10 bg-surface-light px-2.5 py-1.5 text-xs font-semibold text-white outline-none focus:border-brand-gold disabled:opacity-50"
      >
        {PROPERTY_STATUSES.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </select>
      {isPending && <Loader2 size={14} className="animate-spin text-gold-accent" />}
      {saved && !isPending && <Check size={14} className="text-green-400" />}
    </div>
  );
}
