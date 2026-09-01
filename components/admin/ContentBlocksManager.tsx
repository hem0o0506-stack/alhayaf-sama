'use client';

import { useState, useTransition } from 'react';
import { Plus, Trash2, X, Calendar, Clock, Zap } from 'lucide-react';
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

const DAYS = [
  { value: 0, label: 'الأحد' },
  { value: 1, label: 'الاثنين' },
  { value: 2, label: 'الثلاثاء' },
  { value: 3, label: 'الأربعاء' },
  { value: 4, label: 'الخميس' },
  { value: 5, label: 'الجمعة' },
  { value: 6, label: 'السبت' },
];

function scheduleSummary(block: ContentBlock) {
  const parts: string[] = [];
  if (block.start_date || block.end_date) {
    parts.push(
      `من ${block.start_date ? new Date(block.start_date).toLocaleDateString('ar-SA') : '—'} إلى ${
        block.end_date ? new Date(block.end_date).toLocaleDateString('ar-SA') : '—'
      }`
    );
  }
  if (block.days_of_week && block.days_of_week.length > 0 && block.days_of_week.length < 7) {
    parts.push(block.days_of_week.map((d) => DAYS[d]?.label).join('، '));
  }
  if (block.start_time || block.end_time) {
    parts.push(`${block.start_time?.slice(0, 5) ?? '—'} - ${block.end_time?.slice(0, 5) ?? '—'}`);
  }
  return parts.length > 0 ? parts.join(' | ') : 'عرض دائم';
}

export default function ContentBlocksManager({
  initialBlocks,
}: {
  initialBlocks: ContentBlock[];
}) {
  const [blocks, setBlocks] = useState(initialBlocks);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<ContentBlock | null>(null);
  const [showScheduling, setShowScheduling] = useState(false);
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
    'w-full rounded-lg border border-white/10 bg-surface px-4 py-2.5 text-sm outline-none focus:border-brand-gold';

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-extrabold text-white md:text-2xl">إدارة المحتوى</h1>
        <Button
          onClick={() => {
            setEditing(null);
            setShowScheduling(false);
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
            <div className="min-w-0 flex-1">
              <p className="text-xs text-gold-accent">
                {PLACEMENTS.find((p) => p.value === block.placement)?.label}
              </p>
              <p className="font-bold text-white">{block.title}</p>
              <p className="line-clamp-1 text-sm text-white/50">{block.body}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/40">
                <span className="flex items-center gap-1">
                  <Calendar size={11} />
                  {scheduleSummary(block)}
                </span>
                {block.is_animated && (
                  <span className="flex items-center gap-1 text-gold-accent">
                    <Zap size={11} />
                    متحرك
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => {
                setEditing(block);
                setShowScheduling(
                  !!(block.start_date || block.end_date || block.start_time || block.days_of_week)
                );
                setShowForm(true);
              }}
              className="text-sm text-gold-accent hover:underline"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <div className="card-base my-8 w-full max-w-lg p-6">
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

              {/* طريقة العرض: ثابت أو متحرك */}
              <div className="flex gap-4 rounded-lg border border-white/10 p-3">
                <label className="flex items-center gap-2 text-sm text-white/80">
                  <input
                    type="radio"
                    name="is_animated"
                    value="off"
                    defaultChecked={!editing?.is_animated}
                    className="accent-brand-gold"
                  />
                  محتوى ثابت
                </label>
                <label className="flex items-center gap-2 text-sm text-white/80">
                  <input
                    type="radio"
                    name="is_animated"
                    value="on"
                    defaultChecked={editing?.is_animated}
                    className="accent-brand-gold"
                  />
                  محتوى متحرك (شريط متنقل — للبانر والإعلان فقط)
                </label>
              </div>

              {/* الجدولة الذكية */}
              <button
                type="button"
                onClick={() => setShowScheduling(!showScheduling)}
                className="flex w-full items-center justify-between rounded-lg border border-dashed border-white/20 p-3 text-sm text-white/60 hover:border-brand-gold hover:text-gold-accent"
              >
                <span className="flex items-center gap-2">
                  <Clock size={16} />
                  جدولة ظهور المحتوى (اختياري)
                </span>
                <span>{showScheduling ? '▲' : '▼'}</span>
              </button>

              {showScheduling && (
                <div className="space-y-3 rounded-lg border border-white/10 p-3">
                  <p className="text-xs text-white/40">
                    اترك أي حقل فارغاً لعدم تقييد العرض بذلك الشرط. الجمع بين
                    عدة شروط ممكن (مثال: من تاريخ معين، وفي أيام محددة، وخلال
                    ساعات محددة معاً).
                  </p>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs text-white/60">من تاريخ</label>
                      <input
                        type="date"
                        name="start_date"
                        defaultValue={editing?.start_date ?? ''}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-white/60">إلى تاريخ</label>
                      <input
                        type="date"
                        name="end_date"
                        defaultValue={editing?.end_date ?? ''}
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs text-white/60">
                      أيام الأسبوع (اتركها كلها بدون تحديد = كل الأيام)
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {DAYS.map((day) => (
                        <label
                          key={day.value}
                          className="flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-xs text-white/70"
                        >
                          <input
                            type="checkbox"
                            name="days_of_week"
                            value={day.value}
                            defaultChecked={editing?.days_of_week?.includes(day.value)}
                            className="h-3.5 w-3.5 accent-brand-gold"
                          />
                          {day.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs text-white/60">من الساعة</label>
                      <input
                        type="time"
                        name="start_time"
                        defaultValue={editing?.start_time?.slice(0, 5) ?? ''}
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-white/60">إلى الساعة</label>
                      <input
                        type="time"
                        name="end_time"
                        defaultValue={editing?.end_time?.slice(0, 5) ?? ''}
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              )}

              <label className="flex items-center gap-2 text-sm text-white/80">
                <input
                  type="checkbox"
                  name="is_active"
                  defaultChecked={editing?.is_active ?? true}
                  className="h-4 w-4 accent-brand-gold"
                />
                فعّال (تشغيل/إيقاف عام — بجانب شروط الجدولة أعلاه)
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
