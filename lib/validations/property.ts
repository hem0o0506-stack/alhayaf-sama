import { z } from 'zod';

// دالة مساعدة: تحوّل الحقول الفارغة إلى undefined بدل 0 أو ''
const optionalNumber = z.preprocess(
  (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
  z.number().positive().optional()
);

const optionalText = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  z.string().optional()
);

const optionalUrl = z.preprocess(
  (val) => (val === '' || val === null ? undefined : val),
  z.string().url('رابط غير صالح').optional()
);

export const propertySchema = z.object({
  title: z.string().min(3, 'اسم العقار يجب أن يكون 3 أحرف على الأقل'),
  property_type: optionalText,
  purpose: z.enum(['sale', 'rent'], { required_error: 'اختر الغرض' }),
  status: z.enum([
    'for_sale',
    'for_rent',
    'available',
    'reserved',
    'rented',
    'sold',
    'unavailable',
  ]),
  price: optionalNumber,
  city: optionalText,
  district: optionalText,
  area_sqm: optionalNumber,
  bedrooms: optionalNumber,
  bathrooms: optionalNumber,
  description: optionalText,
  video_url: optionalUrl,
  external_url: optionalUrl,
  map_url: optionalUrl,
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

export type PropertyFormValues = z.infer<typeof propertySchema>;
