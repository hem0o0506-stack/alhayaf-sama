'use client';

import { useState, useTransition } from 'react';
import { Plus, Trash2, Pencil, GripVertical, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import { SOCIAL_PLATFORMS, resolveSocialIcon } from '@/lib/socialIcons';
import {
  createSocialLink,
  updateSocialLink,
  deleteSocialLink,
  toggleSocialLinkVisibility,
} from '@/app/admin/(dashboard)/social-links/actions';
import type { SocialLink } from '@/types/database.types';

export default function SocialLinksManager({
  initialLinks,
}: {
  initialLinks: SocialLink[];
}) {
  const [links, setLinks] = useState(initialLinks);
  const [editing, setEditing] = useState<SocialLink | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      if (editing) {
        await updateSocialLink(editing.id, formData);
      } else {
        formData.set('sort_order', String(links.length));
        await createSocialLink(formData);
      }
      setShowForm(false);
      setEditing(null);
      window.location.reload();
    });
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-white md:text-2xl">إدارة روابط التواصل</h1>
        <Button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          إضافة رابط جديد
        </Button>
      </div>

      <div className="space-y-3">
        {links.map((link) => {
          const IconComp = resolveSocialIcon(link.icon_key);
          return (
            <div key={link.id} className="card-base flex flex-wrap items-center gap-3 p-4">
              <GripVertical size={16} className="text-white/30" />
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gold/10 text-gold-accent">
                <IconComp size={18} />
              </span>
              <div className="flex-1">
                <p className="font-bold text-white">{link.label}</p>
                <p className="truncate text-sm text-white/50">{link.url}</p>
              </div>
              <button
                disabled={isPending}
                onClick={() => {
                  const newValue = !link.is_visible;
                  setLinks((prev) =>
                    prev.map((l) =>
                      l.id === link.id ? { ...l, is_visible: newValue } : l
                    )
                  );
                  startTransition(() => {
                    toggleSocialLinkVisibility(link.id, newValue);
                  });
                }}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
                  link.is_visible ? 'bg-brand-gold' : 'bg-white/15'
                }`}
              >
                <span
                  className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                    link.is_visible ? 'translate-x-[-1.375rem]' : 'translate-x-[-0.125rem]'
                  } right-0.5`}
                />
              </button>
              <button
                onClick={() => {
                  setEditing(link);
                  setShowForm(true);
                }}
                className="text-white/60 hover:text-gold-accent"
              >
                <Pencil size={16} />
              </button>
              <button
                onClick={() => {
                  if (!confirm('هل تريد حذف هذا الرابط؟')) return;
                  setLinks((prev) => prev.filter((l) => l.id !== link.id));
                  startTransition(() => {
                    deleteSocialLink(link.id);
                  });
                }}
                className="text-white/60 hover:text-red-400"
              >
                <Trash2 size={16} />
              </button>
            </div>
          );
        })}
        {links.length === 0 && (
          <p className="p-8 text-center text-white/40">لا توجد روابط بعد.</p>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="card-base w-full max-w-md p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold text-white">
                {editing ? 'تعديل الرابط' : 'إضافة رابط جديد'}
              </h2>
              <button onClick={() => setShowForm(false)}>
                <X size={20} className="text-white/60" />
              </button>
            </div>

            <form action={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm text-white/80">
                  اسم الرابط
                </label>
                <input
                  name="label"
                  required
                  defaultValue={editing?.label}
                  placeholder="مثال: واتساب"
                  className="w-full rounded-lg border border-white/10 bg-surface px-4 py-2.5 text-sm outline-none focus:border-brand-gold"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm text-white/80">
                  المنصة / الأيقونة
                </label>
                <select
                  name="icon_key"
                  defaultValue={editing?.icon_key ?? 'other'}
                  className="w-full rounded-lg border border-white/10 bg-surface px-4 py-2.5 text-sm outline-none focus:border-brand-gold"
                >
                  {SOCIAL_PLATFORMS.map((platform) => (
                    <option key={platform.key} value={platform.key}>
                      {platform.label}
                    </option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-white/40">
                  اختر "أخرى" لأي منصة غير موجودة بالقائمة — ستظهر بأيقونة عامة.
                </p>
              </div>

              <div>
                <label className="mb-1.5 block text-sm text-white/80">
                  الرابط (URL)
                </label>
                <input
                  name="url"
                  required
                  type="url"
                  defaultValue={editing?.url}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-white/10 bg-surface px-4 py-2.5 text-sm outline-none focus:border-brand-gold"
                />
              </div>

              <label className="flex items-center gap-2 text-sm text-white/80">
                <input
                  type="checkbox"
                  name="is_visible"
                  defaultChecked={editing?.is_visible ?? true}
                  className="h-4 w-4 accent-brand-gold"
                />
                ظاهر للزوار
              </label>

              <Button type="submit" loading={isPending} className="w-full">
                حفظ
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
