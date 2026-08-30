import { createClient } from '@/lib/supabase/server';
import Hero from '@/components/home/Hero';
import AboutSection from '@/components/home/AboutSection';
import FeaturedProperties from '@/components/home/FeaturedProperties';
import OffersSection from '@/components/home/OffersSection';
import ContactLinksSection from '@/components/home/ContactLinksSection';
import SpecialPromoSection from '@/components/home/SpecialPromoSection';
import CertificationsSection from '@/components/home/CertificationsSection';
import OfficeInfoSection from '@/components/home/OfficeInfoSection';
import PageViewTracker from '@/components/shared/PageViewTracker';

// إعادة توليد الصفحة كل 60 ثانية لضمان ظهور آخر تعديلات لوحة الإدارة بسرعة
export const revalidate = 60;

export default async function HomePage() {
  const supabase = createClient();

  const [
    { data: settingsRows },
    { data: aboutBlock },
    { data: specialBlock },
    { data: featuredProperties },
    { data: offers },
    { data: socialLinks },
  ] = await Promise.all([
    supabase.from('site_settings').select('*'),
    supabase
      .from('content_blocks')
      .select('*')
      .eq('placement', 'home')
      .eq('is_active', true)
      .order('sort_order')
      .limit(1)
      .maybeSingle(),
    supabase
      .from('content_blocks')
      .select('*')
      .eq('placement', 'special')
      .eq('is_active', true)
      .order('sort_order')
      .limit(1)
      .maybeSingle(),
    supabase
      .from('properties')
      .select('*, property_images(*)')
      .eq('is_featured', true)
      .eq('is_published', true)
      .order('created_at', { ascending: false })
      .limit(6),
    supabase
      .from('offers')
      .select('*')
      .eq('is_active', true)
      .order('sort_order')
      .limit(6),
    supabase
      .from('social_links')
      .select('*')
      .eq('is_visible', true)
      .order('sort_order'),
  ]);

  const settings = Object.fromEntries(
    (settingsRows ?? []).map((s) => [s.key, s.value])
  );

  return (
    <>
      <Hero
        title={settings.hero_title ?? 'الهياف سما للعقارات'}
        subtitle={
          settings.hero_subtitle ?? 'شريكك الموثوق في عالم العقارات'
        }
      />
      <AboutSection block={aboutBlock ?? null} />
      <FeaturedProperties properties={featuredProperties ?? []} />
      <SpecialPromoSection block={specialBlock ?? null} />
      <OffersSection offers={offers ?? []} />
      <OfficeInfoSection />
      <CertificationsSection />
      <ContactLinksSection links={socialLinks ?? []} />
      <PageViewTracker path="/" />
    </>
  );
}
