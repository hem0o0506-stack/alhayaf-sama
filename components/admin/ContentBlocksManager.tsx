'use client';

import { useState, useTransition } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import {
  createContentBlock,
  updateContentBlock,
  deleteContentBlock,
} from '@/app/admin/(dashboard)/content/actions';
import type { ContentBlock } from '@/types/database.types';

const PLACEMENTS = [
  { value: 'home', label: 'الصفحة الرئيسية — قسم "نبذة عن المكتب"' },
  { value: 'special', label: 'الصفحة الرئيسية — قسم مميز إضافي (بعد العقارات المميزة)' },
  { value: 'offers', label: 'أعلى صفحة العروض (نص تعريفي)' },
  { value: 'banner', label: 'شريط إعلاني أعلى كل صفحات الموقع' },
  { value: 'announcement', label: 'إعلان أعلى كل صفحات الموقع (نفس شكل البانر)' },
];

export default function ContentBlocksManager({
  initialBlocks,
}: {
  initialBlocks: ContentBlock[];
}) {
  const [blocks, setBlocks] = useState(initialBlocks);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ContentBlock | null>(null);
  const [isPending, startTransition] = useTransition();

  function handleSubmit(formData: FormData) {
    startTransition(async () => {
      if (editing) {
        await updateContentBlock(editing.id, formData);
      } else {
        await createContentBlock(formData);
      }
      setShowForm(false);
      setEditing(null);
      window.location.reload();
    });
  }

  const inputClass =
    'w-full rounded-lg border border-white/10 bg-brand-black px-4 py-2.5 text-sm outline-none focus:border-brand-gold';

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-white md:text-2xl">إدارة المحتوى</h1>
        <Button
          onClick={() => {
            setEditing(null);
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          إضافة محتوى
        </Button>
      </div>

      <div className="space-y-3">
        {blocks.map((block) => (
          <div key={block.id} className="card-base flex flex-wrap items-center gap-3 p-4">
            <div className="flex-1">
              <p className="text-xs text-brand-gold">
                {PLACEMENTS.find((p) => p.value === block.placement)?.label}
              </p>
              <p className="font-bold text-white">{block.title}</p>
              <p className="line-clamp-1 text-sm text-white/50">{block.body}</p>
            </div>
            <button
              onClick={() => {
                setEditing(block);
                setShowForm(true);
              }}
              className="text-sm text-brand-gold hover:underline"
            >
              تعديل
            </button>
            <button
              onClick={() => {
                if (!confirm('حذف هذا العنصر؟')) return;
                setBlocks((prev) => prev.filter((b) => b.id !== block.id));
                startTransition(() => {
                  deleteContentBlock(block.id);
                });
              }}
              className="text-white/60 hover:text-red-400"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
        {blocks.length === 0 && (
          <p className="p-8 text-center text-white/40">لا يوجد محتوى بعد.</p>
        )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="card-base w-full max-w-lg p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-bold text-white">
                {editing ? 'تعديل المحتوى' : 'إضافة محتوى'}
              </h2>
              <button onClick={() => setShowForm(false)}>
                <X size={20} className="text-white/60" />
              </button>
            </div>

            <form action={handleSubmit} className="space-y-4">
              <select
                name="placement"
                defaultValue={editing?.placement ?? 'home'}
                className={inputClass}
              >
                {PLACEMENTS.map((p) => (
                  <option key={p.value} value={p.value}>
                    {p.label}
                  </option>
                ))}
              </select>

              <input
                name="title"
                placeholder="العنوان"
                defaultValue={editing?.title ?? ''}
                className={inputClass}
              />

              <textarea
                name="body"
                rows={4}
                placeholder="النص"
                defaultValue={editing?.body ?? ''}
                className={inputClass}
              />

              <input type="file" name="image" accept="image/*" className={inputClass} />

              <input
                name="link_url"
                placeholder="رابط (اختياري)"
                defaultValue={editing?.link_url ?? ''}
                className={inputClass}
              />

              <label className="flex items-center gap-2 text-sm text-white/80">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked={editing?.is_active ?? true}
                  className="h-4 w-4 accent-brand-gold"
                />
                فعّال (ظاهر للزوار)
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
