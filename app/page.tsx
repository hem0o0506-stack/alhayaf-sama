import { createClient } from '@/lib/supabase/server';
import Hero from '@/components/home/Hero';
import AboutSection from '@/components/home/AboutSection';
import FeaturedProperties from '@/components/home/FeaturedProperties';
import ContactLinksSection from '@/components/home/ContactLinksSection';
import SpecialPromoSection from '@/components/home/SpecialPromoSection';
import CertificationsSection from '@/components/home/CertificationsSection';
import OfficeInfoSection from '@/components/home/OfficeInfoSection';
import PageViewTracker from '@/components/shared/PageViewTracker';
import { isContentBlockVisibleNow } from '@/lib/contentSchedule';
import { getNewBadgeDays } from '@/lib/settings';

// إعادة توليد الصفحة كل 60 ثانية لضمان ظهور آخر تعديلات لوحة الإدارة بسرعة
export const revalidate = 60;

export default async function HomePage() {
  const supabase = createClient();
  const newBadgeDays = await getNewBadgeDays();

  const [
    { data: settingsRows },
    { data: aboutBlocks },
    { data: specialBlocks },
    { data: featuredProperties },
    { data: socialLinks },
  ] = await Promise.all([
    supabase.from('site_settings').select('*'),
    supabase
      .from('content_blocks')
      .select('*')
      .eq('placement', 'home')
      .eq('is_active', true)
      .order('sort_order'),
    supabase
      .from('content_blocks')
      .select('*')
      .eq('placement', 'special')
      .eq('is_active', true)
      .order('sort_order'),
    supabase
      .from('properties')
      .select('*, property_images(*)')
      .eq('is_featured', true)
      .eq('is_published', true)
      .order('created_at', { ascending: false })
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

  // نطبّق فلتر الجدولة (تاريخ/يوم/وقت) هنا، ونأخذ أول عنصر مطابق حالياً
  const aboutBlock = (aboutBlocks ?? []).find(isContentBlockVisibleNow) ?? null;
  const specialBlock = (specialBlocks ?? []).find(isContentBlockVisibleNow) ?? null;

  return (
    <>
      <Hero
        title={settings.hero_title ?? 'الهياف سما للعقارات'}
        subtitle={
          settings.hero_subtitle ?? 'شريكك الموثوق في عالم العقارات'
        }
      />
      <AboutSection block={aboutBlock} />
      <FeaturedProperties
        properties={featuredProperties ?? []}
        title={settings.home_featured_title}
        subtitle={settings.home_featured_subtitle}
        newBadgeDays={newBadgeDays}
      />
      <SpecialPromoSection block={specialBlock} />
      <OfficeInfoSection />
      <CertificationsSection />
      <ContactLinksSection links={socialLinks ?? []} />
      <PageViewTracker path="/" />
    </>
  );
}
