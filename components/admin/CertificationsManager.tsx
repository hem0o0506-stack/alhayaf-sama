'use client';

import { useState, useTransition } from 'react';
import Image from 'next/image';
import { Trash2, UploadCloud } from 'lucide-react';
import Button from '@/components/ui/Button';
import {
  createCertification,
  deleteCertification,
  toggleCertification,
} from '@/app/admin/(dashboard)/certifications/actions';
import type { Certification } from '@/types/database.types';

export default function CertificationsManager({
  initialItems,
}: {
  initialItems: Certification[];
}) {
  const [items, setItems] = useState(initialItems);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(formData: FormData) {
    setError(null);
    startTransition(async () => {
      const result = await createCertification(formData);
      if (result?.error) {
        setError(result.error);
        return;
      }
      window.location.reload();
    });
  }

  return (
    <div>
      <h1 className="mb-2 text-2xl font-extrabold text-white">الاعتمادات والشهادات</h1>
      <p className="mb-6 text-sm text-white/50">
        تظهر في الصفحة الرئيسية ضمن قسم &quot;اعتماداتنا وتراخيصنا&quot;. إذا لم تضف أي
        اعتماد، لن يظهر القسم إطلاقاً.
      </p>

      <form action={handleSubmit} className="card-base mb-8 space-y-4 p-6">
        <div>
          <label className="mb-1.5 block text-sm text-white/80">
            اسم الاعتماد (اختياري)
          </label>
          <input
            name="title"
            placeholder="مثال: ترخيص الهيئة العامة للعقار"
            className="w-full rounded-lg border border-white/10 bg-brand-black px-4 py-2.5 text-sm outline-none focus:border-brand-gold"
          />
        </div>

        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-white/15 p-6 text-white/50 hover:border-brand-gold hover:text-brand-gold">
          <UploadCloud size={26} />
          <span className="text-sm">اختر صورة الاعتماد أو الشهادة</span>
          <input type="file" name="image" accept="image/*" required className="hidden" />
        </label>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <Button type="submit" loading={isPending}>
          إضافة اعتماد
        </Button>
      </form>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {items.map((item) => (
            <div key={item.id} className="card-base overflow-hidden">
              <div className="relative aspect-square bg-white/5">
                <Image
                  src={item.image_url}
                  alt={item.title ?? 'اعتماد'}
                  fill
                  sizes="200px"
                  className="object-contain p-3"
                />
              </div>
              <div className="p-3">
                {item.title && (
                  <p className="mb-2 truncate text-xs text-white/70">{item.title}</p>
                )}
                <div className="flex items-center justify-between">
                  <button
                    onClick={() => {
                      const v = !item.is_visible;
                      setItems((prev) =>
                        prev.map((x) => (x.id === item.id ? { ...x, is_visible: v } : x))
                      );
                      startTransition(() => {
                        toggleCertification(item.id, v);
                      });
                    }}
                    className={`text-xs ${
                      item.is_visible ? 'text-green-400' : 'text-white/40'
                    }`}
                  >
                    {item.is_visible ? 'ظاهر' : 'مخفي'}
                  </button>
                  <button
                    onClick={() => {
                      if (!confirm('حذف هذا الاعتماد؟')) return;
                      setItems((prev) => prev.filter((x) => x.id !== item.id));
                      startTransition(() => {
                        deleteCertification(item.id);
                      });
                    }}
                    className="text-white/50 hover:text-red-400"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-white/40">
          لم تتم إضافة أي اعتمادات بعد.
        </p>
      )}
    </div>
  );
}
