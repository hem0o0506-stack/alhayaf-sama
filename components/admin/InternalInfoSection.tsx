'use client';

import type { PropertyInternalInfo } from '@/types/database.types';

const CONTACT_STATUSES = [
  'لم يتم التواصل بعد',
  'تم التواصل - بانتظار الرد',
  'موافق على الشروط',
  'يحتاج متابعة',
  'غير مهتم حالياً',
];

export default function InternalInfoSection({
  info,
}: {
  info?: PropertyInternalInfo | null;
}) {
  const inputClass =
    'w-full rounded-lg border border-white/10 bg-surface-light px-4 py-2.5 text-sm outline-none focus:border-brand-gold';
  const labelClass = 'mb-1.5 block text-sm font-medium text-white/80';

  return (
    <div>
      <p className="mb-4 rounded-lg border border-red-400/30 bg-red-400/5 p-3 text-xs text-red-300">
        🔒 هذه المعلومات خاصة بالإدارة فقط — محمية على مستوى قاعدة البيانات
        نفسها، ولا يمكن لأي زائر الوصول إليها مهما كانت الطريقة. لا تظهر أبداً
        في صفحة العقار العامة.
      </p>

      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={labelClass}>اسم صاحب العقار</label>
          <input name="owner_name" defaultValue={info?.owner_name ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>رقم جوال صاحب العقار</label>
          <input name="owner_phone" defaultValue={info?.owner_phone ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>رقم واتساب صاحب العقار</label>
          <input
            name="owner_whatsapp"
            defaultValue={info?.owner_whatsapp ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>اسم المسوّق الذي أحضر العرض</label>
          <input name="referred_by" defaultValue={info?.referred_by ?? ''} className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>رقم مرجعي داخلي للعقار</label>
          <input
            name="internal_reference"
            defaultValue={info?.internal_reference ?? ''}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>نسبة/قيمة عمولة المكتب</label>
          <input
            name="commission_value"
            defaultValue={info?.commission_value ?? ''}
            placeholder="مثال: 2.5% أو 15,000 ريال"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>حالة التواصل مع صاحب العقار</label>
          <select
            name="contact_status"
            defaultValue={info?.contact_status ?? ''}
            className={inputClass}
          >
            <option value="">— اختر —</option>
            {CONTACT_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>تاريخ آخر تواصل</label>
          <input
            type="date"
            name="last_contact_date"
            defaultValue={info?.last_contact_date ?? ''}
            className={inputClass}
          />
        </div>
      </div>

      <div className="mt-4">
        <label className={labelClass}>ملاحظات داخلية</label>
        <textarea
          name="internal_notes"
          rows={3}
          defaultValue={info?.internal_notes ?? ''}
          className={inputClass}
        />
      </div>

      <div className="mt-4">
        <label className={labelClass}>معلومات إضافية خاصة بالإدارة</label>
        <textarea
          name="extra_info"
          rows={3}
          defaultValue={info?.extra_info ?? ''}
          className={inputClass}
        />
      </div>
    </div>
  );
}
