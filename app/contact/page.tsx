import * as Icons from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import AnimatedSection from '@/components/ui/AnimatedSection';
import OfficeInfoSection from '@/components/home/OfficeInfoSection';
import PageViewTracker from '@/components/shared/PageViewTracker';

export const revalidate = 30;

export default async function ContactPage() {
  const supabase = createClient();
  const { data: links } = await supabase
    .from('social_links')
    .select('*')
    .eq('is_visible', true)
    .order('sort_order');

  return (
    <div>
      <PageViewTracker path="/contact" />

      <div className="section-padding mx-auto max-w-5xl pb-0">
        <AnimatedSection className="mb-12 text-center">
          <h1 className="text-3xl font-extrabold">
            <span className="gold-text-gradient">تواصل</span> معنا
          </h1>
          <p className="mt-3 text-white/60">
            نسعد بتواصلكم معنا عبر أي من القنوات التالية
          </p>
        </AnimatedSection>

        {links && links.length > 0 ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((link, i) => {
              const IconComp = (Icons as any)[link.icon_key] ?? Icons.Link2;
              return (
                <AnimatedSection key={link.id} delay={i * 0.06}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="card-base flex items-center gap-4 p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 hover:shadow-glow"
                  >
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-gold/10 text-gold-accent">
                      <IconComp size={26} />
                    </span>
                    <span className="min-w-0 flex-1 font-bold text-white">
                      {link.label}
                    </span>
                  </a>
                </AnimatedSection>
              );
            })}
          </div>
        ) : (
          <p className="text-center text-white/50">
            لم تتم إضافة وسائل تواصل بعد.
          </p>
        )}
      </div>

      {/* معلومات المكتب — تظهر تلقائياً إن أضافها الأدمن من الإعدادات */}
      <OfficeInfoSection />
    </div>
  );
}
