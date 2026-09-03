'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils';

/** يحوّل القيم الفارغة إلى null بدل '' أو 0 حتى لا تظهر للمستخدم */
function txt(formData: FormData, key: string): string | null {
  const v = formData.get(key);
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s === '' ? null : s;
}

function num(formData: FormData, key: string): number | null {
  const s = txt(formData, key);
  if (s === null) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

function parseJson<T>(formData: FormData, key: string, fallback: T): T {
  const s = txt(formData, key);
  if (!s) return fallback;
  try {
    return JSON.parse(s) as T;
  } catch {
    return fallback;
  }
}

/** يبني كائن بيانات العقار من النموذج — كل الحقول اختيارية */
function buildPropertyData(formData: FormData) {
  const publishedAt = txt(formData, 'published_at');
  return {
    title: txt(formData, 'title') ?? 'عقار بدون عنوان',
    description: txt(formData, 'description'),
    property_type: txt(formData, 'property_type'),
    category: txt(formData, 'category') ?? 'residential',
    purpose_text: txt(formData, 'purpose_text'),
    status: (txt(formData, 'status') ?? 'available') as any,

    price_type: txt(formData, 'price_type') ?? 'fixed',
    price: num(formData, 'price'),
    price_min: num(formData, 'price_min'),
    price_max: num(formData, 'price_max'),
    current_bid: num(formData, 'current_bid'),

    city: txt(formData, 'city'),
    region: txt(formData, 'region'),
    district: txt(formData, 'district'),
    detailed_location: txt(formData, 'detailed_location'),
    map_url: txt(formData, 'map_url'),
    latitude: num(formData, 'latitude'),
    longitude: num(formData, 'longitude'),

    land_area: num(formData, 'land_area'),
    building_area: num(formData, 'building_area'),
    area_sqm: num(formData, 'area_sqm'),
    land_length: num(formData, 'land_length'),
    land_width: num(formData, 'land_width'),
    land_depth: num(formData, 'land_depth'),
    frontage_length: num(formData, 'frontage_length'),
    extra_dimensions: txt(formData, 'extra_dimensions'),

    rooms: num(formData, 'rooms'),
    bedrooms: num(formData, 'bedrooms'),
    bathrooms: num(formData, 'bathrooms'),
    living_rooms: num(formData, 'living_rooms'),
    majlis_count: num(formData, 'majlis_count'),
    kitchens: num(formData, 'kitchens'),
    parking_spots: num(formData, 'parking_spots'),
    floors: num(formData, 'floors'),
    property_age: num(formData, 'property_age'),
    build_year: num(formData, 'build_year'),

    features: formData.getAll('features').map(String).filter(Boolean),
    facades: formData.getAll('facades').map(String).filter(Boolean),
    streets: parseJson(formData, 'streets', [] as any[]),

    video_url: txt(formData, 'video_url'),
    additional_info: txt(formData, 'additional_info'),
    published_at: publishedAt ? new Date(publishedAt).toISOString() : null,

    is_featured: formData.get('is_featured') === 'on',
    is_published: formData.get('is_published') === 'on',
  };
}

/** يحفظ الروابط المخصصة للعقار */
async function saveCustomLinks(
  supabase: any,
  propertyId: string,
  formData: FormData,
  replaceExisting: boolean
) {
  const links = parseJson<{ label: string; icon_key: string; url: string }[]>(
    formData,
    'custom_links',
    []
  );

  if (replaceExisting) {
    await supabase.from('property_links').delete().eq('property_id', propertyId);
  }

  const valid = links.filter((l) => l.url?.trim() && l.label?.trim());
  if (valid.length === 0) return null;

  const { error } = await supabase.from('property_links').insert(
    valid.map((l, i) => ({
      property_id: propertyId,
      label: l.label.trim(),
      icon_key: l.icon_key || 'Link2',
      url: l.url.trim(),
      sort_order: i,
    }))
  );
  return error ? `فشل حفظ الروابط: ${error.message}` : null;
}

/** يرفع الصور ويحفظ روابطها — يُظهر خطأ صريح عند الفشل */
async function uploadImages(
  supabase: any,
  propertyId: string,
  formData: FormData,
  startOrder: number
) {
  const files = formData.getAll('images') as File[];
  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    if (!file || file.size === 0) continue;
    const path = `${propertyId}/${Date.now()}-${i}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('properties')
      .upload(path, file);
    if (uploadError) {
      return `فشل رفع الصورة "${file.name}": ${uploadError.message}`;
    }
    const { data: urlData } = supabase.storage.from('properties').getPublicUrl(path);
    const { error: dbError } = await supabase.from('property_images').insert({
      property_id: propertyId,
      image_url: urlData.publicUrl,
      sort_order: startOrder + i,
      is_cover: startOrder === 0 && i === 0,
    });
    if (dbError) {
      return `تم رفع الصورة لكن فشل حفظ رابطها: ${dbError.message}`;
    }
  }
  return null;
}

/** يحفظ المعلومات الداخلية الخاصة بالأدمن في جدول منفصل تماماً — هذا
 * الجدول لا تربطه أي سياسة قراءة عامة، فحتى لو حاول أي زائر جلب بيانات
 * العقار مباشرة من قاعدة البيانات، لن يحصل على أي من هذه الحقول إطلاقاً. */
async function saveInternalInfo(supabase: any, propertyId: string, formData: FormData) {
  const internalData = {
    property_id: propertyId,
    owner_name: txt(formData, 'owner_name'),
    owner_phone: txt(formData, 'owner_phone'),
    owner_whatsapp: txt(formData, 'owner_whatsapp'),
    referred_by: txt(formData, 'referred_by'),
    internal_reference: txt(formData, 'internal_reference'),
    commission_value: txt(formData, 'commission_value'),
    contact_status: txt(formData, 'contact_status'),
    last_contact_date: txt(formData, 'last_contact_date'),
    internal_notes: txt(formData, 'internal_notes'),
    extra_info: txt(formData, 'extra_info'),
  };

  // لا نحفظ صفاً فارغاً بالكامل بلا داعٍ
  const hasAnyValue = Object.entries(internalData).some(
    ([key, v]) => key !== 'property_id' && v
  );
  if (!hasAnyValue) return null;

  const { error } = await supabase
    .from('property_internal_info')
    .upsert(internalData, { onConflict: 'property_id' });
  return error ? `فشل حفظ المعلومات الداخلية: ${error.message}` : null;
}

/** يحفظ الفيديوهات الجديدة المرفوعة مسبقاً للتخزين (رابطها فقط، الملف
 * نفسه مرفوع بالفعل مباشرة من المتصفح) بربطها بالعقار بعد إنشائه/تعديله. */
async function saveNewVideos(
  supabase: any,
  propertyId: string,
  formData: FormData,
  startOrder: number
) {
  const urls = formData.getAll('new_video_urls').map(String).filter(Boolean);
  for (let i = 0; i < urls.length; i++) {
    const { error } = await supabase.from('property_videos').insert({
      property_id: propertyId,
      video_url: urls[i],
      sort_order: startOrder + i,
    });
    if (error) return `فشل ربط الفيديو بالعقار: ${error.message}`;
  }
  return null;
}

function revalidateAll(id?: string) {
  revalidatePath('/admin/properties');
  revalidatePath('/properties');
  revalidatePath('/');
  if (id) revalidatePath(`/properties/${id}`);
}

export async function createProperty(formData: FormData) {
  const supabase = createClient();
  const data = buildPropertyData(formData);
  const slug = `${slugify(data.title)}-${Date.now()}`;

  const { data: property, error } = await supabase
    .from('properties')
    .insert({ ...data, slug })
    .select()
    .single();

  if (error) return { error: `فشل حفظ العقار: ${error.message}` };

  const uploadErr = await uploadImages(supabase, property.id, formData, 0);
  if (uploadErr) return { error: uploadErr };

  const linkErr = await saveCustomLinks(supabase, property.id, formData, false);
  if (linkErr) return { error: linkErr };

  const internalErr = await saveInternalInfo(supabase, property.id, formData);
  if (internalErr) return { error: internalErr };

  const videoErr = await saveNewVideos(supabase, property.id, formData, 0);
  if (videoErr) return { error: videoErr };

  revalidateAll(property.id);
  return { success: true, id: property.id };
}

export async function updateProperty(id: string, formData: FormData) {
  const supabase = createClient();
  const data = buildPropertyData(formData);

  const { error } = await supabase.from('properties').update(data).eq('id', id);
  if (error) return { error: `فشل حفظ التعديلات: ${error.message}` };

  const existingCount = Number(formData.get('existing_images_count') ?? 0);
  const uploadErr = await uploadImages(supabase, id, formData, existingCount);
  if (uploadErr) return { error: uploadErr };

  const linkErr = await saveCustomLinks(supabase, id, formData, true);
  if (linkErr) return { error: linkErr };

  const internalErr = await saveInternalInfo(supabase, id, formData);
  if (internalErr) return { error: internalErr };

  // فيديوهات جديدة مضافة أثناء التعديل — نستخدم رقماً تصاعدياً كبيراً
  // لضمان ترتيبها بعد أي فيديوهات موجودة مسبقاً بدون الحاجة لاستعلام إضافي
  const videoErr = await saveNewVideos(supabase, id, formData, Date.now());
  if (videoErr) return { error: videoErr };

  revalidateAll(id);
  return { success: true };
}

export async function deleteProperty(id: string) {
  const supabase = createClient();
  const { error } = await supabase.from('properties').delete().eq('id', id);
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}

export async function togglePropertyField(
  id: string,
  field: 'is_published' | 'is_featured',
  value: boolean
) {
  const supabase = createClient();
  const { error } = await supabase.from('properties').update({ [field]: value }).eq('id', id);
  if (error) return { error: error.message };
  revalidateAll(id);
  return { success: true };
}

export async function updatePropertyStatus(id: string, status: string) {
  const supabase = createClient();
  const { error } = await supabase.from('properties').update({ status }).eq('id', id);
  if (error) return { error: error.message };
  revalidateAll(id);
  return { success: true };
}

export async function deletePropertyImage(imageId: string) {
  const supabase = createClient();
  const { error } = await supabase.from('property_images').delete().eq('id', imageId);
  if (error) return { error: error.message };
  revalidateAll();
  return { success: true };
}
