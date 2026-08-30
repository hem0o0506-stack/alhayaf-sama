import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import PropertyGallery from '@/components/properties/PropertyGallery';
import AnimatedSection from '@/components/ui/AnimatedSection';
import { STATUS_CONFIG, statusShowsOverlay } from '@/components/properties/StatusOverlay';
import { formatPrice, buildPropertyWhatsAppLink } from '@/lib/utils';
import {
  MapPin,
  BedDouble,
  Bath,
  Ruler,
  MessageCircle,
  Map,
  Globe,
  CheckCircle2,
  Clock,
  Ban,
  Star,
} from 'lucide-react';

export const revalidate = 30;

const STATUS_ICONS = { check: CheckCircle2, clock: Clock, ban: Ban };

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
  const { data: settingsRow } = await supabase
    .from('site_settings')
    .select('*')
    .eq('key', 'whatsapp_number')
    .maybeSingle();
  const whatsappNumber = settingsRow?.value ?? '';

  const headersList = headers();
  const host = headersList.get('host');
  const protocol = host?.includes('localhost') ? 'http' : 'https';
  const propertyUrl = host ? `${protocol}://${host}/properties/${property.id}` : undefined;

  const isUnavailable = statusShowsOverlay(property.status);
  const statusConfig = STATUS_CONFIG[property.status];
  const StatusIcon = statusConfig ? STATUS_ICONS[statusConfig.icon] : null;

  const locationText = [property.district, property.city].filter(Boolean).join('، ');

  // التفاصيل الرقمية — تُخفى تماماً إن كانت فارغة أو صفر
  const specs: { icon: typeof Ruler; label: string }[] = [];
  if (property.area_sqm) specs.push({ icon: Ruler, label: `${property.area_sqm} م²` });
  if (property.bedrooms) specs.push({ icon: BedDouble, label: `${property.bedrooms} غرف` });
  if (property.bathrooms) specs.push({ icon: Bath, label: `${property.bathrooms} حمام` });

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
          {/* حالة العقار — بارزة جداً إن كان غير متاح */}
          {isUnavailable && statusConfig && StatusIcon ? (
            <div className="mb-4 flex items-center justify-center gap-2 rounded-xl border border-brand-gold/50 bg-brand-gold/10 px-4 py-3 text-lg font-extrabold text-brand-gold">
              <StatusIcon size={22} />
              {statusConfig.label}
            </div>
          ) : (
            statusConfig && (
              <span className="inline-block rounded-full bg-brand-gold px-3 py-1 text-xs font-bold text-brand-black">
                {statusConfig.label}
              </span>
            )
          )}

          {property.is_featured && (
            <span className="mr-2 inline-flex items-center gap-1 rounded-full bg-brand-gold/20 px-3 py-1 text-xs font-bold text-brand-gold">
              <Star size={12} fill="currentColor" />
              عقار مميز
            </span>
          )}

          <h1 className="mt-3 text-2xl font-extrabold md:text-3xl">{property.title}</h1>

          {locationText && (
            <p className="mt-2 flex items-center gap-1 text-white/60">
              <MapPin size={16} /> {locationText}
            </p>
          )}

          {property.price ? (
            <p className="mt-4 text-3xl font-extrabold text-brand-gold">
              {formatPrice(property.price)}
            </p>
          ) : (
            <p className="mt-4 text-xl font-bold text-brand-gold/80">السعر عند التواصل</p>
          )}

          {specs.length > 0 && (
            <div
              className={`mt-6 grid gap-4 rounded-xl border border-white/10 p-4 text-center`}
              style={{ gridTemplateColumns: `repeat(${specs.length}, minmax(0, 1fr))` }}
            >
              {specs.map((spec, i) => {
                const Icon = spec.icon;
                return (
                  <div key={i}>
                    <Icon className="mx-auto mb-1 text-brand-gold" size={20} />
                    <p className="text-sm text-white/70">{spec.label}</p>
                  </div>
                );
              })}
            </div>
          )}

          {property.description && (
            <p className="mt-6 whitespace-pre-line leading-8 text-white/70">
              {property.description}
            </p>
          )}

          <div className="mt-8 flex flex-col gap-3">
            {whatsappNumber && (
              <a
                href={buildPropertyWhatsAppLink(
                  whatsappNumber,
                  {
                    title: property.title,
                    price: property.price,
                    location: locationText,
                  },
                  propertyUrl,
                  isUnavailable
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-gold"
              >
                <MessageCircle size={18} />
                {isUnavailable ? 'استفسر عن عقارات مشابهة' : 'تواصل معنا للاستفسار'}
              </a>
            )}

            {/* الروابط تظهر كأيقونات بأسماء واضحة — لا عناوين URL طويلة */}
            {property.map_url && (
              <a
                href={property.map_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                <Map size={18} />
                موقع العقار على الخريطة
              </a>
            )}

            {property.external_url && (
              <a
                href={property.external_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                <Globe size={18} />
                رابط إضافي
              </a>
            )}
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
}
