'use client';

import { useEffect, useState } from 'react';
import { useTheme } from 'next-themes';
import { Sun, Moon } from 'lucide-react';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // نتجنب اختلاف الواجهة بين السيرفر والمتصفح (Hydration Mismatch)
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return <div className="h-9 w-9" aria-hidden />;
  }

  const isLight = theme === 'light';

  return (
    <button
      onClick={() => setTheme(isLight ? 'dark' : 'light')}
      aria-label={isLight ? 'التبديل للوضع الداكن' : 'التبديل للوضع الفاتح'}
      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-white/80 transition-colors hover:border-brand-gold hover:text-gold-accent"
    >
      {isLight ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}
