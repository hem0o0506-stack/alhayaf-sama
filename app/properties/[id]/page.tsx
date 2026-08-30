import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import PropertyGallery from '@/components/properties/PropertyGallery';
import AnimatedSection from '@/components/ui/AnimatedSection';
import { formatPrice, statusLabel, buildWhatsAppLink } from '@/lib/utils';
import { MapPin, BedDouble, Bath, Ruler, MessageCircle, Map } from 'lucide-react';

export const revalidate = 30;

async function getProperty(id: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from('properties')
    .select('*, property_images(*)')
    .eq('id', id)
    .eq('is_published', true)
    .maybeSingle();
  return data;
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const property = await getProperty(params.id);
  if (!property) return { title: 'عقار غير موجود' };
  return {
    title: `${property.title} — الهياف سما للعقارات`,
    description: property.description?.slice(0, 150) ?? undefined,
  };
}

export default async function PropertyDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const property = await getProperty(params.id);
  if (!property) notFound();

  const supabase = createClient();
  const { data: settingsRows } = await supabase
    .from('site_settings')
    .select('*')
    .eq('key', 'whatsapp_number')
    .maybeSingle();

  const whatsappNumber = settingsRows?.value ?? '';

  return (
    <div className="section-padding mx-auto max-w-6xl">
      <div className="grid gap-10 lg:grid-cols-5">
        <AnimatedSection className="lg:col-span-3">
          <PropertyGallery
            images={property.property_images ?? []}
            videoUrl={property.video_url}
          />
        </AnimatedSection>

        <AnimatedSection direction="left" className="lg:col-span-2">
          <span className="inline-block rounded-full bg-brand-gold px-3 py-1 text-xs font-bold text-brand-black">
            {statusLabel(property.status)}
          </span>
          <h1 className="mt-3 text-2xl font-extrabold md:text-3xl">
            {property.title}
          </h1>
          <p className="mt-2 flex items-center gap-1 text-white/60">
            <MapPin size={16} /> {property.district}، {property.city}
          </p>

          <p className="mt-4 text-3xl font-extrabold text-brand-gold">
            {formatPrice(property.price)}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-4 rounded-xl border border-white/10 p-4 text-center">
            <div>
              <Ruler className="mx-auto mb-1 text-brand-gold" size={20} />
              <p className="text-sm text-white/70">{property.area_sqm ?? '—'} م²</p>
            </div>
            <div>
              <BedDouble className="mx-auto mb-1 text-brand-gold" size={20} />
              <p className="text-sm text-white/70">{property.bedrooms ?? '—'} غرف</p>
            </div>
            <div>
              <Bath className="mx-auto mb-1 text-brand-gold" size={20} />
              <p className="text-sm text-white/70">{property.bathrooms ?? '—'} حمام</p>
            </div>
          </div>

          {property.description && (
            <p className="mt-6 whitespace-pre-line leading-8 text-white/70">
              {property.description}
            </p>
          )}

          <div className="mt-8 flex flex-col gap-3">
            {whatsappNumber && (
              <a
                href={buildWhatsAppLink(whatsappNumber, property.title)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                <MessageCircle size={18} />
                تواصل معنا للاستفسار
              </a>
            )}
            {property.map_url && (
              <a
                href={property.map_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                <Map size={18} />
                عرض الموقع على الخريطة
              </a>
            )}
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
}
