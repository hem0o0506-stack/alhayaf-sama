import { z } from 'zod';

export const propertySchema = z.object({
  title: z.string().min(3, 'اسم العقار يجب أن يكون 3 أحرف على الأقل'),
  property_type: z.string().min(1, 'اختر نوع العقار'),
  purpose: z.enum(['sale', 'rent'], { required_error: 'اختر الغرض' }),
  status: z.enum(['for_sale', 'for_rent', 'sold', 'rented']),
  price: z.coerce.number().positive('السعر يجب أن يكون رقماً موجباً'),
  city: z.string().min(1, 'المدينة مطلوبة'),
  district: z.string().min(1, 'الحي مطلوب'),
  area_sqm: z.coerce.number().positive().optional().nullable(),
  bedrooms: z.coerce.number().int().nonnegative().optional().nullable(),
  bathrooms: z.coerce.number().int().nonnegative().optional().nullable(),
  description: z.string().optional().nullable(),
  video_url: z.string().url('رابط غير صالح').optional().or(z.literal('')).nullable(),
  external_url: z.string().url('رابط غير صالح').optional().or(z.literal('')).nullable(),
  map_url: z.string().url('رابط غير صالح').optional().or(z.literal('')).nullable(),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
});

export type PropertyFormValues = z.infer<typeof propertySchema>;
