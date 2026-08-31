'use client';

import { useState } from 'react';
import Image from 'next/image';
import { UploadCloud, X } from 'lucide-react';
import { deleteOfferImage } from '@/app/admin/(dashboard)/offers/actions';
import type { OfferImage } from '@/types/database.types';

export default function OfferGalleryUploader({
  existingImages = [],
}: {
  existingImages?: OfferImage[];
}) {
  const [previews, setPreviews] = useState<string[]>([]);
  const [existing, setExisting] = useState(existingImages);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setPreviews(files.map((f) => URL.createObjectURL(f)));
  }

  async function handleDeleteExisting(id: string) {
    if (!confirm('هل تريد حذف هذه الصورة من المعرض؟')) return;
    await deleteOfferImage(id);
    setExisting((prev) => prev.filter((img) => img.id !== id));
  }

  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-white/80">
        صور المعرض الإضافية (اختياري — لعرضها في صفحة تفاصيل العرض)
      </label>

      {existing.length > 0 && (
        <div className="mb-3 flex flex-wrap gap-3">
          {existing.map((img) => (
            <div
              key={img.id}
              className="relative h-20 w-28 overflow-hidden rounded-lg border border-white/10"
            >
              <Image src={img.image_url} alt="" fill className="object-cover" />
              <button
                type="button"
                onClick={() => handleDeleteExisting(img.id)}
                className="absolute left-1 top-1 rounded-full bg-black/70 p-1 text-white hover:bg-red-600"
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      <input type="hidden" name="existing_gallery_count" value={existing.length} />

      <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-white/15 p-6 text-white/50 hover:border-brand-gold hover:text-gold-accent">
        <UploadCloud size={28} />
        <span className="text-sm">اضغط لرفع صور إضافية للمعرض (يمكن اختيار أكثر من صورة)</span>
        <input
          type="file"
          name="gallery_images"
          multiple
          accept="image/*"
          onChange={handleChange}
          className="hidden"
        />
      </label>

      {previews.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-3">
          {previews.map((src, i) => (
            <div
              key={i}
              className="relative h-20 w-28 overflow-hidden rounded-lg border border-brand-gold/40"
            >
              <Image src={src} alt="" fill className="object-cover" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
