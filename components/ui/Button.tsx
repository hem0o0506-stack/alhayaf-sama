import { cn } from '@/lib/utils';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'gold' | 'outline' | 'ghost' | 'danger';
  loading?: boolean;
}

export default function Button({
  variant = 'gold',
  loading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const variants = {
    gold: 'bg-brand-gold text-brand-black hover:shadow-glow hover:scale-[1.02]',
    outline:
      'border border-brand-gold/60 text-gold-accent hover:bg-brand-gold/10',
    ghost: 'text-white/80 hover:text-gold-accent',
    danger: 'bg-red-600/90 text-white hover:bg-red-600',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <Loader2 size={16} className="animate-spin" />}
      {children}
    </button>
  );
}
