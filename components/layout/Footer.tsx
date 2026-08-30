import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import Logo from './Logo';
import * as Icons from 'lucide-react';

export default async function Footer() {
  const supabase = createClient();

  const { data: socialLinks } = await supabase
    .from('social_links')
    .select('*')
    .eq('is_visible', true)
    .order('sort_order', { ascending: true });

  const { data: settingsRows } = await supabase
    .from('site_settings')
    .select('*')
    .in('key', ['phone_number', 'site_name']);

  const settings = Object.fromEntries(
    (settingsRows ?? []).map((s) => [s.key, s.value])
  );

  return (
    <footer className="border-t border-white/10 bg-brand-black">
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-10">
        <div className="flex flex-col items-center gap-8 text-center">
          <Logo size="sm" />

          <p className="max-w-md text-sm text-white/60">
            {settings.site_name ?? 'الهياف سما للعقارات'} — شريكك الموثوق في
            بيع وإيجار العقارات.
          </p>

          {socialLinks && socialLinks.length > 0 && (
            <div className="flex flex-wrap justify-center gap-4">
              {socialLinks.map((link) => {
                const IconComp =
                  (Icons as any)[link.icon_key] ?? Icons.Link2;
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/80 transition-all duration-300 hover:border-brand-gold hover:text-brand-gold hover:shadow-glow"
                    aria-label={link.label}
                  >
                    <IconComp size={18} />
                  </a>
                );
              })}
            </div>
          )}

          <div className="flex gap-6 text-sm text-white/50">
            <Link href="/properties" className="hover:text-brand-gold">
              العقارات
            </Link>
            <Link href="/offers" className="hover:text-brand-gold">
              العروض
            </Link>
            <Link href="/contact" className="hover:text-brand-gold">
              تواصل معنا
            </Link>
          </div>

          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} جميع الحقوق محفوظة —{' '}
            {settings.site_name ?? 'الهياف سما للعقارات'}
          </p>
        </div>
      </div>
    </footer>
  );
}
