'use client';

import { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X, PlayCircle } from 'lucide-react';
import type { PropertyImage } from '@/types/database.types';

export default function PropertyGallery({
  images,
  videoUrl,
  videos,
}: {
  images: PropertyImage[];
  /** فيديو واحد قديم (للتوافق مع البيانات السابقة) */
  videoUrl?: string | null;
  /** قائمة فيديوهات متعددة (النظام الجديد) */
  videos?: string[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [activeVideoIndex, setActiveVideoIndex] = useState<number | null>(null);

  const sorted = [...images].sort((a, b) => a.sort_order - b.sort_order);

  // دمج الفيديو القديم (إن وُجد) مع قائمة الفيديوهات المتعددة الجديدة
  const allVideos = [...(videoUrl ? [videoUrl] : []), ...(videos ?? [])];

  function next() {
    setActiveIndex((i) => (i + 1) % sorted.length);
  }
  function prev() {
    setActiveIndex((i) => (i - 1 + sorted.length) % sorted.length);
  }

  if (sorted.length === 0 && allVideos.length === 0) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-2xl bg-surface-light text-white/30">
        لا توجد صور لهذا العقار
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-white/10">
        {sorted[activeIndex] && (
          <button className="h-full w-full" onClick={() => setLightboxOpen(true)}>
            <Image
              src={sorted[activeIndex].image_url}
              alt="صورة العقار"
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              priority
              className="object-cover"
            />
          </button>
        )}
        {sorted.length > 1 && (
          <>
            <button
              onClick={prev}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-brand-gold hover:text-brand-black"
            >
              <ChevronRight size={20} />
            </button>
            <button
              onClick={next}
              className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-2 text-white hover:bg-brand-gold hover:text-brand-black"
            >
              <ChevronLeft size={20} />
            </button>
          </>
        )}
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto">
        {sorted.map((img, i) => (
          <button
            key={img.id}
            onClick={() => setActiveIndex(i)}
            className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 ${
              i === activeIndex ? 'border-brand-gold' : 'border-transparent'
            }`}
          >
            <Image src={img.image_url} alt="" fill sizes="96px" className="object-cover" />
          </button>
        ))}
        {allVideos.map((_, i) => (
          <button
            key={`video-${i}`}
            onClick={() => setActiveVideoIndex(i)}
            className="relative flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-surface-light text-gold-accent"
          >
            <PlayCircle size={24} />
            {allVideos.length > 1 && (
              <span className="absolute bottom-1 right-1 text-[10px] text-white/50">
                {i + 1}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightboxOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setLightboxOpen(false)}
          >
            <button
              className="absolute top-5 left-5 text-white"
              onClick={() => setLightboxOpen(false)}
            >
              <X size={28} />
            </button>
            <div className="relative h-[80vh] w-full max-w-4xl">
              {sorted[activeIndex] && (
                <Image
                  src={sorted[activeIndex].image_url}
                  alt="صورة العقار"
                  fill
                  className="object-contain"
                />
              )}
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              className="absolute right-5 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white"
            >
              <ChevronRight size={24} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              className="absolute left-5 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white"
            >
              <ChevronLeft size={24} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Video modal */}
      <AnimatePresence>
        {activeVideoIndex !== null && allVideos[activeVideoIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setActiveVideoIndex(null)}
          >
            <button
              className="absolute top-5 left-5 text-white"
              onClick={() => setActiveVideoIndex(null)}
            >
              <X size={28} />
            </button>
            <video
              src={allVideos[activeVideoIndex]}
              controls
              autoPlay
              className="max-h-[80vh] w-full max-w-4xl rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
