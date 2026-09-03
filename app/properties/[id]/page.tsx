import { notFound } from 'next/navigation';
import { headers } from 'next/headers';
import type { Metadata } from 'next';
import * as Icons from 'lucide-react';
import { createClient } from '@/lib/supabase/server';
import PropertyGallery from '@/components/properties/PropertyGallery';
import SimilarProperties from '@/components/properties/SimilarProperties';
import AnimatedSection from '@/components/ui/AnimatedSection';
import PageViewTracker from '@/components/shared/PageViewTracker';
import ShareButton from '@/components/shared/ShareButton';
import TrackedContactButtons from '@/components/properties/TrackedContactButtons';
import { STATUS_CONFIG, statusShowsOverlay } from '@/components/properties/StatusOverlay';
import { formatPriceDisplay, buildPropertyWhatsAppLink } from '@/lib/utils';
import { getNewBadgeDays } from '@/lib/settings';
import { MapPin, CheckCircle2, Clock, Ban, Star, Calendar, Sparkles, Tag as TagIcon } from 'lucide-react';

export const revalidate = 30;

const STATUS_ICONS = { check: CheckCircle2, clock: Clock, ban: Ban };
const CATEGORY_LABELS: Record<string, string> = {
  residential: '🏠 سكني',
  commercial: '🏢 تجاري',
  investment: '📈 استثماري',
};

async function getProperty(id: string) {
  const supabase = createClient();
  const { data } = await supabase
    .from('properties')
    .select('*, property_images(*), property_links(*), property_videos(*)')
    .eq('id', id)
    .eq('is_published', true)
    .maybeSingle();
  return data;
}

function isNew(publishedAt: string | null, createdAt: string, maxDays: number) {
  const ref = publishedAt ?? createdAt;
  if (!ref) return false;
  const elapsedDays = (Date.now() - new Date(ref).getTime()) / (1000 * 60 * 60 * 24);
  return elapsedDays <= maxDays;
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const property = await getProperty(params.id);
  if (!property) return { title: 'عقار غير موجود' };

  const { main: priceText } = formatPriceDisplay(property);
  const description =
    property.description?.slice(0, 150) ??
    [property.property_type, property.district, property.city].filter(Boolean).join(' - ');
  const cover =
    property.property_images?.find((i: any) => i.is_cover) ?? property.property_images?.[0];
  const title = `${property.title}${priceText ? ` — ${priceText}` : ''} | الهياف سما للعقارات`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: cover ? [{ url: cover.image_url, width: 1200, height: 630 }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: cover ? [cover.image_url] : undefined,
    },
  };
}

function InfoRow({ label, value }: { label: string; value: any }) {
  if (value === null || value === undefined || value === '' || value === 0) return null;
  return (
    <div className="flex items-center justify-between border-b border-white/5 py-2.5 text-sm">
      <span className="text-white/50">{label}</span>
      <span className="font-semibold text-white">{value}</span>
    </div>
  );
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
  const { data: phoneRow } = await supabase
    .from('site_settings')
    .select('*')
    .eq('key', 'phone_number')
    .maybeSingle();
  const whatsappNumber = settingsRow?.value ?? '';
  const phoneNumber = phoneRow?.value ?? '';

  const headersList = headers();
  const host = headersList.get('host');
  const protocol = host?.includes('localhost') ? 'http' : 'https';
  const propertyUrl = host ? `${protocol}://${host}/properties/${property.id}` : '';

  const isUnavailable = statusShowsOverlay(property.status);
  const statusConfig = STATUS_CONFIG[property.status];
  const StatusIcon = statusConfig ? STATUS_ICONS[statusConfig.icon] : null;
  const newBadgeDays = await getNewBadgeDays();
  const newBadge = isNew(property.published_at, property.created_at, newBadgeDays);

  const locationText = [property.district, property.city, property.region]
    .filter(Boolean)
    .join('، ');

  const { main: priceMain, bid: priceBid } = formatPriceDisplay(property);

  const hasAreas =
    property.land_area || property.building_area || property.area_sqm ||
    property.land_length || property.land_width || property.land_depth ||
    property.frontage_length || property.extra_dimensions;

  const hasBuilding =
    property.rooms || property.bedrooms || property.bathrooms || property.living_rooms ||
    property.majlis_count || property.kitchens || property.parking_spots ||
    property.floors || property.property_age || property.build_year;

  const streets = (property.streets ?? []) as { direction: string; width: number | null }[];
  const validStreets = streets.filter((s) => s?.direction);
  const features = (property.features ?? []).filter(Boolean);
  const facades = (property.facades ?? []).filter(Boolean);
  const links = property.property_links ?? [];

  const whatsappLink = whatsappNumber
    ? buildPropertyWhatsAppLink(
        whatsappNumber,
        { title: property.title, price: property.price, location: locationText },
        propertyUrl,
        isUnavailable
      )
    : null;

  return (
    <div className="section-padding mx-auto max-w-6xl">
      <PageViewTracker path={`/properties/${property.id}`} propertyId={property.id} />

      <div className="grid gap-10 lg:grid-cols-5">
        <AnimatedSection className="lg:col-span-3">
          <PropertyGallery
            images={property.property_images ?? []}
            videoUrl={property.video_url}
            videos={(property.property_videos ?? [])
              .sort((a: any, b: any) => a.sort_order - b.sort_order)
              .map((v: any) => v.video_url)}
          />
        </AnimatedSection>

        <AnimatedSection direction="left" className="lg:col-span-2">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {/* الغرض والحالة منفصلان بوضوح كما هو مطلوب */}
            {property.purpose_text && (
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-white/80">
                الغرض: {property.purpose_text}
              </span>
            )}
            {statusConfig && !isUnavailable && (
              <span className="rounded-full bg-brand-gold px-3 py-1 text-xs font-bold text-brand-black">
                الحالة: {statusConfig.label}
              </span>
            )}
            {property.is_featured && (
              <span className="flex items-center gap-1 rounded-full bg-brand-gold/20 px-3 py-1 text-xs font-bold text-gold-accent">
                <Star size={12} fill="currentColor" /> مميز
              </span>
            )}
            {newBadge && (
              <span className="flex items-center gap-1 rounded-full border border-brand-gold bg-surface/90 px-3 py-1 text-xs font-bold text-gold-accent backdrop-blur-sm">
                <Sparkles size={12} />
                جديد
              </span>
            )}
          </div>

          {isUnavailable && statusConfig && StatusIcon && (
            <div className="mb-4 flex items-center justify-center gap-2 rounded-xl border border-brand-gold/50 bg-brand-gold/10 px-4 py-3 text-lg font-extrabold text-gold-accent">
              <StatusIcon size={22} />
              الحالة: {statusConfig.label}
            </div>
          )}

          <div className="flex items-start justify-between gap-3">
            <h1 className="text-2xl font-extrabold md:text-3xl">{property.title}</h1>
            <ShareButton
              title={property.title}
              price={priceMain}
              url={propertyUrl}
              propertyId={property.id}
            />
          </div>

          <div className="mt-1 flex items-center gap-2 text-sm text-gold-accent/80">
            {property.category && CATEGORY_LABELS[property.category] && (
              <span>{CATEGORY_LABELS[property.category]}</span>
            )}
            {property.property_type && <span>· {property.property_type}</span>}
          </div>

          {locationText && (
            <p className="mt-2 flex items-center gap-1 text-white/60">
              <MapPin size={16} /> {locationText}
            </p>
          )}
          {property.detailed_location && (
            <p className="mt-1 text-sm text-white/50">{property.detailed_location}</p>
          )}

          {priceMain && (
            <p className="mt-4 text-3xl font-extrabold text-gold-accent">{priceMain}</p>
          )}
          {priceBid && <p className="mt-1 text-sm font-bold text-white/70">{priceBid}</p>}

          {property.published_at && (
            <p className="mt-3 flex items-center gap-1 text-xs text-white/40">
              <Calendar size={13} />
              تاريخ النشر: {new Date(property.published_at).toLocaleDateString('ar-SA')}
            </p>
          )}

          <TrackedContactButtons
            propertyId={property.id}
            whatsappLink={whatsappLink}
            phoneNumber={phoneNumber}
            isUnavailable={isUnavailable}
          />

          <div className="mt-3 flex flex-col gap-3">
            {links.map((link: any) => {
              const IconComp = (Icons as any)[link.icon_key] ?? Icons.Link2;
              return (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-outline"
                >
                  <IconComp size={18} />
                  {link.label}
                </a>
              );
            })}

            {property.map_url && (
              <a href={property.map_url} target="_blank" rel="noopener noreferrer" className="btn-outline">
                <Icons.MapPin size={18} />
                موقع العقار على الخريطة
              </a>
            )}
          </div>
        </AnimatedSection>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {hasAreas && (
          <AnimatedSection className="card-base p-6">
            <h2 className="mb-3 font-bold text-gold-accent">المساحات والأبعاد</h2>
            <InfoRow label="مساحة الأرض" value={property.land_area && `${property.land_area} م²`} />
            <InfoRow label="مسطح البناء" value={property.building_area && `${property.building_area} م²`} />
            <InfoRow label="مساحة العقار" value={property.area_sqm && `${property.area_sqm} م²`} />
            <InfoRow label="الطول" value={property.land_length && `${property.land_length} م`} />
            <InfoRow label="العرض" value={property.land_width && `${property.land_width} م`} />
            <InfoRow label="العمق" value={property.land_depth && `${property.land_depth} م`} />
            <InfoRow label="طول الواجهة" value={property.frontage_length && `${property.frontage_length} م`} />
            <InfoRow label="أبعاد إضافية" value={property.extra_dimensions} />
          </AnimatedSection>
        )}

        {hasBuilding && (
          <AnimatedSection className="card-base p-6">
            <h2 className="mb-3 font-bold text-gold-accent">تفاصيل المبنى</h2>
            <InfoRow label="عدد الغرف" value={property.rooms} />
            <InfoRow label="غرف النوم" value={property.bedrooms} />
            <InfoRow label="الحمامات" value={property.bathrooms} />
            <InfoRow label="الصالات" value={property.living_rooms} />
            <InfoRow label="المجالس" value={property.majlis_count} />
            <InfoRow label="المطابخ" value={property.kitchens} />
            <InfoRow label="مواقف السيارات" value={property.parking_spots} />
            <InfoRow label="عدد الطوابق" value={property.floors} />
            <InfoRow label="عمر العقار" value={property.property_age && `${property.property_age} سنة`} />
            <InfoRow label="سنة البناء" value={property.build_year} />
          </AnimatedSection>
        )}

        {validStreets.length > 0 && (
          <AnimatedSection className="card-base p-6">
            <h2 className="mb-3 font-bold text-gold-accent">الشوارع المحيطة</h2>
            <ul className="space-y-2">
              {validStreets.map((street, i) => (
                <li key={i} className="flex items-center gap-2 text-sm text-white/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
                  شارع {street.direction}
                  {street.width ? ` بعرض ${street.width} متر` : ''}
                </li>
              ))}
            </ul>
          </AnimatedSection>
        )}

        {facades.length > 0 && (
          <AnimatedSection className="card-base p-6">
            <h2 className="mb-3 font-bold text-gold-accent">الواجهات</h2>
            <div className="flex flex-wrap gap-2">
              {facades.map((f: string) => (
                <span key={f} className="rounded-full bg-white/5 px-3 py-1 text-sm text-white/80">
                  {f}
                </span>
              ))}
            </div>
          </AnimatedSection>
        )}

        {features.length > 0 && (
          <AnimatedSection className="card-base p-6">
            <h2 className="mb-3 font-bold text-gold-accent">المميزات والخدمات</h2>
            <div className="flex flex-wrap gap-2">
              {features.map((f: string) => (
                <span key={f} className="flex items-center gap-1 rounded-full bg-brand-gold/10 px-3 py-1 text-sm text-gold-accent">
                  <CheckCircle2 size={13} />
                  {f}
                </span>
              ))}
            </div>
          </AnimatedSection>
        )}

        {property.description && (
          <AnimatedSection className="card-base p-6 md:col-span-2">
            <h2 className="mb-3 font-bold text-gold-accent">وصف العقار</h2>
            <p className="whitespace-pre-line leading-8 text-white/70">{property.description}</p>
          </AnimatedSection>
        )}

        {property.additional_info && (
          <AnimatedSection className="card-base p-6 md:col-span-2">
            <h2 className="mb-3 font-bold text-gold-accent">معلومات إضافية</h2>
            <p className="whitespace-pre-line leading-8 text-white/70">{property.additional_info}</p>
          </AnimatedSection>
        )}
      </div>

      <SimilarProperties current={property} newBadgeDays={newBadgeDays} />
    </div>
  );
}
