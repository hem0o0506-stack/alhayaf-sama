'use client';

import { useState, useTransition } from 'react';
import { updateSiteSettings } from '@/app/admin/(dashboard)/settings/actions';
import Button from '@/components/ui/Button';
import FormSection from '@/components/admin/FormSection';

export default function SettingsForm({
  settings,
}: {
  settings: Record<string, string>;
}) {
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function handleSubmit(formData: FormData) {
    setSaved(false);
    startTransition(async () => {
      await updateSiteSettings(formData);
      setSaved(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const inputClass =
    'w-full rounded-lg border border-white/10 bg-surface px-4 py-2.5 text-sm outline-none focus:border-brand-gold';
  const labelClass = 'mb-1.5 block text-sm font-medium text-white/80';

  return (
    <form action={handleSubmit} className="max-w-3xl space-y-4">
      {saved && (
        <p className="rounded-lg border border-green-400/30 bg-green-400/10 p-3 text-sm text-green-400">
          تم حفظ الإعدادات بنجاح ✓ — التغييرات ستظهر في الموقع خلال لحظات.
        </p>
      )}

      {/* إعدادات عامة */}
      <FormSection title="إعدادات عامة" defaultOpen>
        <div>
          <label className={labelClass}>اسم الموقع</label>
          <input name="site_name" defaultValue={settings.site_name ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>رقم الهاتف</label>
          <input name="phone_number" defaultValue={settings.phone_number ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>رقم واتساب (مع رمز الدولة، بدون +)</label>
          <input
            name="whatsapp_number"
            placeholder="9665xxxxxxxx"
            defaultValue={settings.whatsapp_number ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>شعار الموقع</label>
          <input type="file" name="logo" accept="image/*" className={inputClass} />
          {settings.logo_url && (
            <p className="mt-1 truncate text-xs text-white/40">
              الشعار الحالي محفوظ ✓ — اختر ملفاً جديداً فقط لاستبداله
            </p>
          )}
        </div>
      </FormSection>

      {/* معلومات المكتب */}
      <FormSection title="معلومات المكتب">
        <div>
          <label className={labelClass}>اسم المكتب</label>
          <input name="office_name" defaultValue={settings.office_name ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>وصف المكتب</label>
          <textarea
            name="office_description"
            rows={3}
            defaultValue={settings.office_description ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>البريد الإلكتروني</label>
          <input
            name="office_email"
            type="email"
            defaultValue={settings.office_email ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>الموقع الإلكتروني</label>
          <input name="office_website" defaultValue={settings.office_website ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>عنوان المكتب (يدعم النصوص الطويلة بالكامل)</label>
          <textarea
            name="office_address"
            rows={2}
            defaultValue={settings.office_address ?? ''}
            className={inputClass}
          />
        </div>
      </FormSection>

      {/* محتوى الصفحة الرئيسية */}
      <FormSection title="محتوى الموقع — الصفحة الرئيسية">
        <div>
          <label className={labelClass}>عنوان Hero</label>
          <input name="hero_title" defaultValue={settings.hero_title ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>وصف Hero</label>
          <textarea
            name="hero_subtitle"
            rows={2}
            defaultValue={settings.hero_subtitle ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>عنوان قسم العقارات المميزة</label>
          <input
            name="home_featured_title"
            defaultValue={settings.home_featured_title ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>وصف قسم العقارات المميزة</label>
          <input
            name="home_featured_subtitle"
            defaultValue={settings.home_featured_subtitle ?? ''}
            className={inputClass}
          />
        </div>
      </FormSection>

      {/* محتوى صفحة من نحن */}
      <FormSection title="محتوى الموقع — صفحة من نحن">
        <div>
          <label className={labelClass}>عنوان الصفحة</label>
          <input name="about_title" defaultValue={settings.about_title ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>النص الكامل</label>
          <textarea
            name="about_body"
            rows={8}
            defaultValue={settings.about_body ?? ''}
            placeholder="اكتب هنا نبذة كاملة عن المكتب، خبرتكم، خدماتكم..."
            className={inputClass}
          />
        </div>
      </FormSection>

      {/* محتوى صفحة تواصل معنا */}
      <FormSection title="محتوى الموقع — صفحة تواصل معنا">
        <div>
          <label className={labelClass}>العنوان</label>
          <input name="contact_title" defaultValue={settings.contact_title ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>النص التعريفي / رسالة ترحيبية</label>
          <textarea
            name="contact_subtitle"
            rows={2}
            defaultValue={settings.contact_subtitle ?? ''}
            className={inputClass}
          />
        </div>
      </FormSection>

      {/* محتوى الفوتر */}
      <FormSection title="محتوى الموقع — الفوتر">
        <div>
          <label className={labelClass}>الوصف المختصر أسفل الشعار</label>
          <input name="footer_tagline" defaultValue={settings.footer_tagline ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>نص حقوق النشر</label>
          <input
            name="footer_copyright"
            defaultValue={settings.footer_copyright ?? ''}
            className={inputClass}
          />
        </div>
      </FormSection>

      {/* شارة العقار الجديد */}
      <FormSection title={'شارة "جديد" على العقارات'}>
        <div>
          <label className={labelClass}>
            عدد الأيام التي تبقى خلالها علامة &quot;جديد&quot; ظاهرة على العقار
          </label>
          <input
            name="new_badge_days"
            type="number"
            min={1}
            defaultValue={settings.new_badge_days || '14'}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-white/40">
            تُحسب من تاريخ نشر العقار — بعد انتهاء هذه المدة تختفي العلامة تلقائياً.
          </p>
        </div>
      </FormSection>

      <div className="sticky bottom-0 border-t border-white/10 bg-surface py-4">
        <Button type="submit" loading={isPending}>
          حفظ الإعدادات
        </Button>
      </div>
    </form>
  );
}
