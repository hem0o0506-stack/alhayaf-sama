import { createClient } from '@/lib/supabase/server';
import AnimatedSection from '@/components/ui/AnimatedSection';
import { Building2, Mail, Globe, MapPin, Phone } from 'lucide-react';

export default async function OfficeInfoSection() {
  const supabase = createClient();
  const { data: rows } = await supabase
    .from('site_settings')
    .select('*')
    .in('key', [
      'office_name',
      'office_description',
      'office_email',
      'office_website',
      'office_address',
      'phone_number',
    ]);

  const s = Object.fromEntries(
    (rows ?? []).map((r) => [r.key, (r.value ?? '').trim()])
  );

  // لا يظهر القسم إطلاقاً إن لم تُملأ أي معلومة
  const hasAny =
    s.office_name ||
    s.office_description ||
    s.office_email ||
    s.office_website ||
    s.office_address ||
    s.phone_number;
  if (!hasAny) return null;

  const contactItems = [
    s.phone_number && {
      icon: Phone,
      label: s.phone_number,
      href: `tel:${s.phone_number.replace(/[^0-9+]/g, '')}`,
    },
    s.office_email && {
      icon: Mail,
      label: s.office_email,
      href: `mailto:${s.office_email}`,
    },
    s.office_website && {
      icon: Globe,
      label: 'الموقع الإلكتروني',
      href: s.office_website.startsWith('http')
        ? s.office_website
        : `https://${s.office_website}`,
    },
    s.office_address && { icon: MapPin, label: s.office_address, href: null },
  ].filter(Boolean) as {
    icon: typeof Phone;
    label: string;
    href: string | null;
  }[];

  return (
    <section className="section-padding mx-auto max-w-4xl">
      <AnimatedSection>
        <div className="card-base border-brand-gold/20 p-6 md:p-10">
          <div className="mb-6 flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-gold/10 text-gold-accent">
              <Building2 size={20} />
            </span>
            <h2 className="text-xl font-extrabold md:text-2xl">
              <span className="gold-text-gradient">
                {s.office_name || 'عن المكتب'}
              </span>
            </h2>
          </div>

          {s.office_description && (
            <p className="whitespace-pre-line leading-8 text-white/70">
              {s.office_description}
            </p>
          )}

          {contactItems.length > 0 && (
            <div className="mt-8 grid gap-3 border-t border-white/10 pt-6 sm:grid-cols-2">
              {contactItems.map((item, i) => {
                const Icon = item.icon;
                const content = (
                  <>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gold/10 text-gold-accent">
                      <Icon size={16} />
                    </span>
                    <span className="min-w-0 flex-1 whitespace-normal break-words">
                      {item.label}
                    </span>
                  </>
                );

                return item.href ? (
                  <a
                    key={i}
                    href={item.href}
                    target={item.href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 rounded-lg p-2 text-sm text-white/80 transition-colors hover:bg-white/5 hover:text-gold-accent"
                  >
                    {content}
                  </a>
                ) : (
                  <div
                    key={i}
                    className="flex items-center gap-3 p-2 text-sm text-white/80"
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </AnimatedSection>
    </section>
  );
}
