import Image from 'next/image';
import { createClient } from '@/lib/supabase/server';
import AnimatedSection from '@/components/ui/AnimatedSection';
import OfficeInfoSection from '@/components/home/OfficeInfoSection';
import CertificationsSection from '@/components/home/CertificationsSection';
import PageViewTracker from '@/components/shared/PageViewTracker';

export const revalidate = 60;

export default async function AboutPage() {
  const supabase = createClient();
  const { data: aboutBlock } = await supabase
    .from('content_blocks')
    .select('*')
    .eq('placement', 'home')
    .eq('is_active', true)
    .order('sort_order')
    .limit(1)
    .maybeSingle();

  return (
    <div>
      <PageViewTracker path="/about" />

      <div className="section-padding mx-auto max-w-5xl">
        <AnimatedSection className="mb-10 text-center">
          <h1 className="text-3xl font-extrabold">
            <span className="gold-text-gradient">من</span> نحن
          </h1>
        </AnimatedSection>

        {aboutBlock ? (
          <div className="grid items-center gap-10 md:grid-cols-2">
            {aboutBlock.image_url && (
              <AnimatedSection direction="right">
                <div className="relative aspect-video overflow-hidden rounded-2xl border border-brand-gold/20 shadow-glow">
                  <Image
                    src={aboutBlock.image_url}
                    alt={aboutBlock.title ?? 'من نحن'}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    className="object-cover"
                  />
                </div>
              </AnimatedSection>
            )}
            <AnimatedSection direction="left" delay={0.15}>
              {aboutBlock.title && (
                <h2 className="text-xl font-bold text-gold-accent">{aboutBlock.title}</h2>
              )}
              {aboutBlock.body && (
                <p className="mt-4 whitespace-pre-line leading-8 text-white/70">
                  {aboutBlock.body}
                </p>
              )}
            </AnimatedSection>
          </div>
        ) : (
          <p className="text-center text-white/50">
            لم تتم إضافة محتوى &quot;من نحن&quot; بعد.
          </p>
        )}
      </div>

      <OfficeInfoSection />
      <CertificationsSection />
    </div>
  );
}
