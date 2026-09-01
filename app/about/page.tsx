import { createClient } from '@/lib/supabase/server';
import AnimatedSection from '@/components/ui/AnimatedSection';
import OfficeInfoSection from '@/components/home/OfficeInfoSection';
import CertificationsSection from '@/components/home/CertificationsSection';
import PageViewTracker from '@/components/shared/PageViewTracker';

export const revalidate = 60;

export default async function AboutPage() {
  const supabase = createClient();
  const { data: rows } = await supabase
    .from('site_settings')
    .select('*')
    .in('key', ['about_title', 'about_body']);

  const s = Object.fromEntries((rows ?? []).map((r) => [r.key, r.value ?? '']));
  const title = s.about_title || 'من نحن';
  const body = s.about_body;

  return (
    <div>
      <PageViewTracker path="/about" />

      <div className="section-padding mx-auto max-w-4xl">
        <AnimatedSection className="mb-10 text-center">
          <h1 className="text-3xl font-extrabold">
            <span className="gold-text-gradient">{title}</span>
          </h1>
        </AnimatedSection>

        {body ? (
          <AnimatedSection delay={0.1}>
            <p className="whitespace-pre-line text-center leading-9 text-white/70">
              {body}
            </p>
          </AnimatedSection>
        ) : (
          <p className="text-center text-white/50">
            لم تتم إضافة محتوى &quot;من نحن&quot; بعد — يمكن إضافته من لوحة
            التحكم ← الإعدادات ← محتوى الموقع ← صفحة من نحن.
          </p>
        )}
      </div>

      <OfficeInfoSection />
      <CertificationsSection />
    </div>
  );
}
