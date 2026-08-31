'use client';

import { useState } from 'react';
import { Users, Eye, TrendingUp, Calendar, MessageCircle, Phone, Share2, Link2 } from 'lucide-react';

interface DailyStat {
  date: string;
  visitors: number;
  views: number;
}

interface TopProperty {
  id: string;
  title: string;
  view_count: number;
}

export default function AnalyticsDashboard({
  summary,
  dailyStats,
  topProperties,
  interactions,
}: {
  summary: { today: number; yesterday: number; week: number; month: number };
  dailyStats: DailyStat[];
  topProperties: TopProperty[];
  interactions?: { whatsapp: number; call: number; share: number; copyLink: number };
}) {
  const [range, setRange] = useState<'7' | '30' | '90'>('30');

  const filtered = dailyStats.slice(-Number(range));
  const maxVisitors = Math.max(...filtered.map((d) => d.visitors), 1);

  const cards = [
    { label: 'زوار اليوم', value: summary.today, icon: Users },
    { label: 'زوار أمس', value: summary.yesterday, icon: Calendar },
    { label: 'زوار هذا الأسبوع', value: summary.week, icon: TrendingUp },
    { label: 'زوار هذا الشهر', value: summary.month, icon: Eye },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-extrabold text-white">الإحصائيات</h1>

      {/* بطاقات مختصرة */}
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="card-base p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-gold/10 text-gold-accent">
                  <Icon size={18} />
                </span>
                <div>
                  <p className="text-2xl font-extrabold text-white">
                    {card.value.toLocaleString('ar-SA')}
                  </p>
                  <p className="text-xs text-white/50">{card.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* الرسم البياني */}
      <div className="card-base mb-8 p-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold text-gold-accent">عدد الزوار يومياً</h2>
          <div className="flex gap-2">
            {(['7', '30', '90'] as const).map((r) => (
              <button
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  range === r
                    ? 'bg-brand-gold text-brand-black'
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                آخر {r} يوم
              </button>
            ))}
          </div>
        </div>

        {filtered.length > 0 ? (
          <div className="flex h-56 items-end gap-1 overflow-x-auto">
            {filtered.map((day) => (
              <div
                key={day.date}
                className="group relative flex min-w-[8px] flex-1 flex-col items-center justify-end"
              >
                <div
                  className="w-full rounded-t bg-brand-gold/70 transition-all hover:bg-brand-gold"
                  style={{ height: `${(day.visitors / maxVisitors) * 100}%`, minHeight: '2px' }}
                />
                <span className="pointer-events-none absolute -top-9 hidden whitespace-nowrap rounded bg-surface px-2 py-1 text-[10px] text-white shadow-lg group-hover:block">
                  {new Date(day.date).toLocaleDateString('ar-SA')}: {day.visitors} زائر
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-12 text-center text-sm text-white/40">
            لا توجد بيانات زيارات بعد. ستظهر الإحصائيات تلقائياً عند زيارة الموقع.
          </p>
        )}
      </div>

      {/* التفاعلات: واتساب / اتصال / مشاركة / نسخ رابط */}
      {interactions && (
        <div className="mb-8">
          <h2 className="mb-3 text-sm font-bold text-white/50">
            التفاعلات (آخر 30 يوم)
          </h2>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { label: 'نقرات واتساب', value: interactions.whatsapp, icon: MessageCircle },
              { label: 'نقرات الاتصال', value: interactions.call, icon: Phone },
              { label: 'عمليات المشاركة', value: interactions.share, icon: Share2 },
              { label: 'نسخ الرابط', value: interactions.copyLink, icon: Link2 },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="card-base flex items-center gap-3 p-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gold/10 text-gold-accent">
                    <Icon size={16} />
                  </span>
                  <div>
                    <p className="text-lg font-extrabold text-white">
                      {item.value.toLocaleString('ar-SA')}
                    </p>
                    <p className="text-xs text-white/50">{item.label}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* أكثر العقارات مشاهدة */}
      <div className="card-base p-6">
        <h2 className="mb-4 font-bold text-gold-accent">أكثر العقارات مشاهدة</h2>
        {topProperties.length > 0 ? (
          <div className="space-y-3">
            {topProperties.map((prop, i) => (
              <div key={prop.id} className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-gold/10 text-xs font-bold text-gold-accent">
                  {i + 1}
                </span>
                <span className="flex-1 truncate text-sm text-white/80">{prop.title}</span>
                <span className="shrink-0 text-sm font-bold text-gold-accent">
                  {prop.view_count.toLocaleString('ar-SA')} مشاهدة
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="py-8 text-center text-sm text-white/40">لا توجد مشاهدات بعد.</p>
        )}
      </div>
    </div>
  );
}
