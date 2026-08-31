'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Share2, MessageCircle, Link2, Check, X, MoreHorizontal } from 'lucide-react';
import { recordInteraction } from '@/lib/analytics';

interface ShareButtonProps {
  title: string;
  price?: string | null;
  url: string;
  propertyId?: string;
  variant?: 'icon' | 'full';
}

export default function ShareButton({
  title,
  price,
  url,
  propertyId,
  variant = 'icon',
}: ShareButtonProps) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const shareText = price
    ? `شوف هذا العقار:\n${title}\nالسعر: ${price}\nرابط العقار: ${url}`
    : `شوف هذا العقار:\n${title}\nرابط العقار: ${url}`;

  function track() {
    recordInteraction('share_click', propertyId);
  }

  async function handleNativeShare() {
    track();
    if (navigator.share) {
      try {
        await navigator.share({ title, text: shareText, url });
      } catch {
        // المستخدم ألغى المشاركة — لا حاجة لأي إجراء
      }
    } else {
      setSheetOpen(true);
    }
  }

  function handleWhatsAppShare() {
    track();
    window.open(
      `https://wa.me/?text=${encodeURIComponent(shareText)}`,
      '_blank',
      'noopener,noreferrer'
    );
    setSheetOpen(false);
  }

  async function handleCopyLink() {
    recordInteraction('copy_link_click', propertyId);
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // نسخ احتياطي في حال فشل الـ Clipboard API
      const textarea = document.createElement('textarea');
      textarea.value = url;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleNativeShare}
        className={
          variant === 'full'
            ? 'btn-outline w-full'
            : 'flex h-9 w-9 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-sm transition-colors hover:bg-brand-gold hover:text-brand-black'
        }
        aria-label="مشاركة العقار"
      >
        <Share2 size={variant === 'full' ? 18 : 16} />
        {variant === 'full' && 'مشاركة العقار'}
      </button>

      {/* Toast تأكيد النسخ */}
      <AnimatePresence>
        {copied && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 left-1/2 z-[200] -translate-x-1/2 rounded-full bg-brand-gold px-5 py-2.5 text-sm font-bold text-brand-black shadow-glow"
          >
            <span className="flex items-center gap-2">
              <Check size={16} />
              تم نسخ رابط العقار بنجاح
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Sheet لمشاركة الموقع الخاصة (عند عدم دعم Web Share API) */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[150] bg-black/70"
              onClick={() => setSheetOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed inset-x-0 bottom-0 z-[160] rounded-t-2xl border-t border-white/10 bg-surface-light p-5 pb-8"
            >
              <div className="mx-auto mb-4 h-1 w-12 rounded-full bg-white/20" />
              <h3 className="mb-4 text-center font-bold text-white">مشاركة العقار</h3>

              <button
                onClick={handleWhatsAppShare}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-white hover:bg-white/5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/15 text-green-400">
                  <MessageCircle size={20} />
                </span>
                مشاركة عبر واتساب
              </button>

              <button
                onClick={() => {
                  handleCopyLink();
                  setSheetOpen(false);
                }}
                className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-white hover:bg-white/5"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gold/15 text-gold-accent">
                  <Link2 size={20} />
                </span>
                نسخ الرابط
              </button>

              {typeof navigator !== 'undefined' && !!(navigator as any).share && (
                <button
                  onClick={() => {
                    track();
                    (navigator as any).share({ title, text: shareText, url });
                    setSheetOpen(false);
                  }}
                  className="flex w-full items-center gap-3 rounded-xl px-4 py-3.5 text-white hover:bg-white/5"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white">
                    <MoreHorizontal size={20} />
                  </span>
                  مشاركة عبر التطبيقات
                </button>
              )}

              <button
                onClick={() => setSheetOpen(false)}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-white/50 hover:bg-white/5"
              >
                <X size={18} />
                إلغاء
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
