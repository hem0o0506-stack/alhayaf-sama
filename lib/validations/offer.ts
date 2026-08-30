import { z } from 'zod';

export const offerSchema = z.object({
  title: z.string().min(3, 'العنوان يجب أن يكون 3 أحرف على الأقل'),
  description: z.string().optional().nullable(),
  price: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? undefined : Number(val)),
    z.number().positive('السعر يجب أن يكون رقماً موجباً').optional()
  ),
  image_url: z.string().url('رابط غير صالح').optional().or(z.literal('')).nullable(),
  video_url: z.string().url('رابط غير صالح').optional().or(z.literal('')).nullable(),
  external_url: z.string().url('رابط غير صالح').optional().or(z.literal('')).nullable(),
  start_date: z.string().optional().nullable(),
  end_date: z.string().optional().nullable(),
  is_active: z.boolean().default(true),
});

export type OfferFormValues = z.infer<typeof offerSchema>;
