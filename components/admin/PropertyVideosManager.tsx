'use client';

import { useRef, useState } from 'react';
import { UploadCloud, X, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import {
  deletePropertyVideo,
  clearLegacyVideo,
} from '@/app/admin/(dashboard)/properties/video-actions';
import type { PropertyVideo } from '@/types/database.types';

interface PendingVideo {
  localId: string;
  url: string;
}

export default function PropertyVideosManager({
  propertyId,
  legacyVideoUrl,
  existingVideos = [],
}: {
  propertyId?: string; // غير موجود عند إنشاء عقار جديد لم يُحفظ بعد
  legacyVideoUrl?: string | null;
  existingVideos?: PropertyVideo[];
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [legacy, setLegacy] = useState(legacyVideoUrl ?? null);
  const [saved, setSaved] = useState(existingVideos);
  const [pending, setPending] = useState<PendingVideo[]>([]);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!file.type.startsWith('video/')) {
      setError('الملف المختار ليس فيديو صالحاً.');
      return;
    }
    const maxSizeMB = 200;
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`حجم الفيديو كبير جداً (الحد الأقصى ${maxSizeMB} ميجابايت).`);
      return;
    }

    setProgress(0);
    const supabase = createClient();
    const path = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.\-_]/g, '')}`;

    try {
      const { data: signedData, error: signedError } = await supabase.storage
        .from('videos')
        .createSignedUploadUrl(path);
      if (signedError || !signedData) {
        throw new Error(signedError?.message ?? 'تعذّر تجهيز رابط الرفع');
      }

      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open('PUT', signedData.signedUrl);
        xhr.setRequestHeader('Content-Type', file.type);
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            setProgress(Math.round((event.loaded / event.total) * 100));
          }
        };
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) resolve();
          else reject(new Error(`فشل الرفع (${xhr.status})`));
        };
        xhr.onerror = () => reject(new Error('فشل الاتصال أثناء رفع الفيديو'));
        xhr.send(file);
      });

      const { data: urlData } = supabase.storage.from('videos').getPublicUrl(path);
      setPending((prev) => [...prev, { localId: path, url: urlData.publicUrl }]);
      setProgress(null);
    } catch (err: any) {
      setError(err.message ?? 'فشل رفع الفيديو');
      setProgress(null);
    } finally {
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  async function handleDeleteExisting(videoId: string) {
    if (!confirm('حذف هذا الفيديو نهائياً؟')) return;
    setSaved((prev) => prev.filter((v) => v.id !== videoId));
    await deletePropertyVideo(videoId);
  }

  async function handleDeleteLegacy() {
    if (!propertyId) return;
    if (!confirm('حذف هذا الفيديو نهائياً؟')) return;
    setLegacy(null);
    await clearLegacyVideo(propertyId);
  }

  function removePending(localId: string) {
    // لم يُحفظ بعد بقاعدة البيانات — إزالته من القائمة المحلية كافية
    setPending((prev) => prev.filter((v) => v.localId !== localId));
  }

  return (
    <div>
      {/* الفيديوهات الجديدة المرفوعة بانتظار الحفظ مع النموذج */}
      {pending.map((v) => (
        <input key={v.localId} type="hidden" name="new_video_urls" value={v.url} />
      ))}

      <div className="mb-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {legacy && (
          <div className="relative overflow-hidden rounded-xl border border-white/10">
            <video src={legacy} controls muted className="aspect-video w-full bg-black" />
            <button
              type="button"
              onClick={handleDeleteLegacy}
              className="absolute left-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-red-600"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {saved.map((v) => (
          <div key={v.id} className="relative overflow-hidden rounded-xl border border-white/10">
            <video src={v.video_url} controls muted className="aspect-video w-full bg-black" />
            <button
              type="button"
              onClick={() => handleDeleteExisting(v.id)}
              className="absolute left-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-red-600"
            >
              <X size={14} />
            </button>
          </div>
        ))}

        {pending.map((v) => (
          <div
            key={v.localId}
            className="relative overflow-hidden rounded-xl border border-brand-gold/40"
          >
            <video src={v.url} controls muted className="aspect-video w-full bg-black" />
            <span className="absolute right-2 top-2 rounded-full bg-brand-gold px-2 py-0.5 text-[10px] font-bold text-brand-black">
              جديد — سيُحفظ عند الإرسال
            </span>
            <button
              type="button"
              onClick={() => removePending(v.localId)}
              className="absolute left-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-red-600"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {progress !== null ? (
        <div className="rounded-xl border border-brand-gold/40 bg-brand-gold/5 p-5 text-center">
          <Loader2 className="mx-auto mb-2 animate-spin text-gold-accent" size={24} />
          <p className="text-sm text-white/70">جاري رفع الفيديو... {progress}%</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full bg-brand-gold transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-white/15 p-6 text-white/50 hover:border-brand-gold hover:text-gold-accent">
          <UploadCloud size={26} />
          <span className="text-sm">
            اضغط لإضافة فيديو جديد (يمكن إضافة أكثر من فيديو للعقار الواحد)
          </span>
          <input
            ref={inputRef}
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="hidden"
          />
        </label>
      )}

      {error && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </div>
  );
}
