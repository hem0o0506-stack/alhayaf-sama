'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function FormSection({
  title,
  subtitle,
  children,
  defaultOpen = false,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="overflow-hidden rounded-xl border border-white/10 bg-brand-black">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-5 py-4 text-right transition-colors hover:bg-white/5"
      >
        <div>
          <h3 className="font-bold text-brand-gold">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-white/40">{subtitle}</p>}
        </div>
        <ChevronDown
          size={20}
          className={`shrink-0 text-white/50 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && <div className="space-y-4 border-t border-white/10 p-5">{children}</div>}
    </div>
  );
}
