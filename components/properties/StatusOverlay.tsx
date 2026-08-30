import { CheckCircle2, Clock, Ban } from 'lucide-react';

export const STATUS_CONFIG: Record<
  string,
  { label: string; icon: 'check' | 'clock' | 'ban'; showOverlay: boolean }
> = {
  for_sale: { label: 'للبيع', icon: 'check', showOverlay: false },
  for_rent: { label: 'للإيجار', icon: 'check', showOverlay: false },
  available: { label: 'متاح', icon: 'check', showOverlay: false },
  reserved: { label: 'محجوز', icon: 'clock', showOverlay: true },
  rented: { label: 'تم التأجير', icon: 'check', showOverlay: true },
  sold: { label: 'تم البيع', icon: 'check', showOverlay: true },
  unavailable: { label: 'غير متاح', icon: 'ban', showOverlay: true },
};

const ICONS = { check: CheckCircle2, clock: Clock, ban: Ban };

export function statusShowsOverlay(status: string) {
  return STATUS_CONFIG[status]?.showOverlay ?? false;
}

export default function StatusOverlay({
  status,
  size = 'md',
}: {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const config = STATUS_CONFIG[status];
  if (!config || !config.showOverlay) return null;

  const Icon = ICONS[config.icon];
  const sizes = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-5 py-2.5 text-sm gap-2',
    lg: 'px-7 py-3.5 text-lg gap-2.5',
  };
  const iconSizes = { sm: 14, md: 18, lg: 24 };

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      {/* طبقة ضبابية خفيفة أنيقة — لا تخفي الصورة تماماً */}
      <div className="absolute inset-0 bg-brand-black/45 backdrop-blur-[3px]" />
      <span
        className={`relative flex items-center rounded-full border border-brand-gold/50 bg-brand-black/85 font-extrabold text-brand-gold shadow-glow ${sizes[size]}`}
      >
        <Icon size={iconSizes[size]} />
        {config.label}
      </span>
    </div>
  );
}
