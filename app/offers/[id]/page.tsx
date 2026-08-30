import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import PropertyGallery from '@/components/properties/PropertyGallery';
import AnimatedSection from '@/components/ui/AnimatedSection';
import { formatPrice, buildOfferWhatsAppLink } from '@/lib/utils';
import { MessageCircle, Globe } from 'lucide-react';

export const revalidate = 30;

async function getOffer(id: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from('offers')
    .select('*, offer_images(*)')
    .eq('id', id)
    .eq('is_active', true)
    .maybeSingle();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const offer = await getOffer(params.id);
  if (!offer) return { title: 'عرض غير موجود' };
  return {
    title: `${offer.title} — الهياف سما للعقارات`,
    description: offer.description?.slice(0, 150) ?? undefined,
  };
}

export default async function OfferDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const offer = await getOffer(params.id);
  if (!offer) notFound();

  const supabase = createClient();
  const { data: settingsRow } = await supabase
    .from('site_settings')
    .select('*')
    .eq('key', 'whatsapp_number')
    .maybeSingle();
  const whatsappNumber = settingsRow?.value ?? '';

  // بناء رابط العرض الكامل تلقائياً حسب النطاق الحالي (يعمل محلياً وعلى الإنتاج بدون إعداد إضافي)
  const headersList = headers();
  const host = headersList.get('host');
  const protocol = host?.includes('localhost') ? 'http' : 'https';
  const offerUrl = host ? `${protocol}://${host}/offers/${offer.id}` : undefined;

  // دمج الصورة الرئيسية مع صور المعرض الإضافية لعرضها معاً
  const galleryImages = [
    ...(offer.image_url
      ? [
          {
            id: 'cover',
            offer_id: offer.id,
            image_url: offer.image_url,
            sort_order: -1,
            is_cover: true,
            created_at: offer.created_at,
          },
        ]
      : []),
    ...(offer.offer_images ?? []),
  ];

  return (
    <div className="section-padding mx-auto max-w-6xl">
      <div className="grid gap-10 lg:grid-cols-5">
        <AnimatedSection className="lg:col-span-3">
          <PropertyGallery images={galleryImages as any} videoUrl={offer.video_url} />
        </AnimatedSection>

        <AnimatedSection direction="left" className="lg:col-span-2">
          <span className="inline-block rounded-full bg-brand-gold px-3 py-1 text-xs font-bold text-brand-black">
            عرض خاص
          </span>
          <h1 className="mt-3 text-2xl font-extrabold md:text-3xl">{offer.title}</h1>

          {offer.price && (
            <p className="mt-4 text-3xl font-extrabold text-brand-gold">
              {formatPrice(offer.price)}
            </p>
          )}

          {offer.description && (
            <p className="mt-6 whitespace-pre-line leading-8 text-white/70">
              {offer.description}
            </p>
          )}

          <div className="mt-8 flex flex-col gap-3">
            {whatsappNumber && (
              <a
                href={buildOfferWhatsAppLink(
                  whatsappNumber,
                  { title: offer.title, description: offer.description, price: offer.price },
                  offerUrl
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                <MessageCircle size={18} />
                تواصل معنا للاستفسار
              </a>
            )}

            {offer.external_url && (
              <a
                href={offer.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
                aria-label="رابط خارجي متعلق بالعرض"
              >
                <Globe size={18} />
                رابط ذو صلة بالعرض
              </a>
            )}
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
}
