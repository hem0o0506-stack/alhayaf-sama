'use client';

import { useState, useTransition } from 'react';
import { updateSiteSettings } from '@/app/admin/(dashboard)/settings/actions';
import Button from '@/components/ui/Button';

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
    });
  }

  const inputClass =
    'w-full rounded-lg border border-white/10 bg-brand-black px-4 py-2.5 text-sm outline-none focus:border-brand-gold';
  const labelClass = 'mb-1.5 block text-sm font-medium text-white/80';

  return (
    <form action={handleSubmit} className="card-base max-w-2xl space-y-5 p-6 md:p-8">
      <div>
        <label className={labelClass}>اسم الموقع</label>
        <input
          name="site_name"
          defaultValue={settings.site_name ?? ''}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>عنوان Hero (الصفحة الرئيسية)</label>
        <input
          name="hero_title"
          defaultValue={settings.hero_title ?? ''}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>وصف Hero</label>
        <textarea
          name="hero_subtitle"
          rows={3}
          defaultValue={settings.hero_subtitle ?? ''}
          className={inputClass}
        />
      </div>

      <div>
        <label className={labelClass}>رقم الهاتف</label>
        <input
          name="phone_number"
          defaultValue={settings.phone_number ?? ''}
          className={inputClass}
        />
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
            الشعار الحالي: {settings.logo_url}
          </p>
        )}
      </div>

      {saved && (
        <p className="text-sm text-green-400">تم حفظ الإعدادات بنجاح ✓</p>
      )}

      <Button type="submit" loading={isPending}>
        حفظ الإعدادات
      </Button>
    </form>
  );
}
