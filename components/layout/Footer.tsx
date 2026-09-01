import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import Logo from './Logo';
import * as Icons from 'lucide-react';
import { resolveSocialIcon } from '@/lib/socialIcons';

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
    .in('key', [
      'site_name',
      'office_name',
      'office_address',
      'footer_tagline',
      'footer_copyright',
    ]);

  const settings = Object.fromEntries(
    (settingsRows ?? []).map((s) => [s.key, (s.value ?? '').trim()])
  );

  const displayName =
    settings.office_name || settings.site_name || 'الهياف سما للعقارات';
  const tagline = settings.footer_tagline || `${displayName} — شريكك الموثوق في بيع وإيجار العقارات.`;
  const copyrightText = settings.footer_copyright || 'جميع الحقوق محفوظة';

  return (
    <footer className="border-t border-white/10 bg-surface">
      <div className="mx-auto max-w-7xl px-5 py-12 md:px-10">
        <div className="flex flex-col items-center gap-6 text-center">
          <Logo size="sm" />

          <p className="max-w-md whitespace-pre-line text-sm text-white/60">
            {tagline}
          </p>

          {settings.office_address && (
            <p className="flex items-start gap-1.5 whitespace-pre-line text-xs text-white/40">
              <Icons.MapPin size={13} className="mt-0.5 shrink-0" />
              {settings.office_address}
            </p>
          )}

          {/* أيقونات التواصل فقط — بدون أرقام أو روابط ظاهرة */}
          {socialLinks && socialLinks.length > 0 && (
            <div className="flex flex-wrap justify-center gap-4">
              {socialLinks.map((link) => {
                const IconComp = resolveSocialIcon(link.icon_key);
                return (
                  <a
                    key={link.id}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 text-white/80 transition-all duration-300 hover:border-brand-gold hover:text-gold-accent hover:shadow-glow"
                    aria-label={link.label}
                    title={link.label}
                  >
                    <IconComp size={18} />
                  </a>
                );
              })}
            </div>
          )}

          <div className="flex gap-6 text-sm text-white/50">
            <Link href="/properties" className="hover:text-gold-accent">
              العقارات
            </Link>
            <Link href="/contact" className="hover:text-gold-accent">
              تواصل معنا
            </Link>
          </div>

          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} {copyrightText} — {displayName}
          </p>
        </div>
      </div>
    </footer>
  );
}
