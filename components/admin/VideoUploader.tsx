'use client';

import { useRef, useState } from 'react';
import { UploadCloud, X, PlayCircle, Loader2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

/**
 * يرفع الفيديو مباشرة من متصفح المستخدم إلى Supabase Storage،
 * متجاوزاً سيرفر Vercel بالكامل — هذا يتفادى حد حجم الطلبات الصارم
 * الذي تفرضه منصات الاستضافة السحابية (Serverless) على أي بيانات تمر عبر السيرفر،
 * ويسمح برفع ملفات فيديو حقيقية بأي حجم معقول مع شريط تقدّم حقيقي.
 */
export default function VideoUploader({
  fieldName,
  initialVideoUrl,
}: {
  fieldName: string;
  initialVideoUrl?: string | null;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(initialVideoUrl ?? null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);

    // تحقق من النوع والحجم قبل الرفع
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
      // رابط رفع موقّع يسمح بالرفع المباشر من المتصفح إلى Storage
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
      setVideoUrl(urlData.publicUrl);
      setProgress(null);
    } catch (err: any) {
      setError(err.message ?? 'فشل رفع الفيديو');
      setProgress(null);
    }
  }

  return (
    <div>
      {/* القيمة الفعلية التي تُحفظ مع نموذج العقار */}
      <input type="hidden" name={fieldName} value={videoUrl ?? ''} />

      {videoUrl && !progress && (
        <div className="relative mb-3 overflow-hidden rounded-xl border border-white/10">
          <video src={videoUrl} controls muted className="aspect-video w-full bg-black" />
          <button
            type="button"
            onClick={() => {
              setVideoUrl(null);
              if (inputRef.current) inputRef.current.value = '';
            }}
            className="absolute left-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-red-600"
          >
            <X size={14} />
          </button>
        </div>
      )}

      {progress !== null ? (
        <div className="rounded-xl border border-brand-gold/40 bg-brand-gold/5 p-5 text-center">
          <Loader2 className="mx-auto mb-2 animate-spin text-gold-accent" size={24} />
          <p className="text-sm text-white/70">جاري رفع الفيديو... {progress}%</p>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-brand-gold transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : (
        <label className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 border-dashed border-white/15 p-6 text-white/50 hover:border-brand-gold hover:text-gold-accent">
          {videoUrl ? <PlayCircle size={26} /> : <UploadCloud size={26} />}
          <span className="text-sm">
            {videoUrl ? 'اضغط لاستبدال الفيديو' : 'اضغط لرفع فيديو من جهازك'}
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
