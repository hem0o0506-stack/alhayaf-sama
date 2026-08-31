'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';

export default function CustomTagsEditor({
  fieldName,
  presetOptions,
  initialSelected = [],
}: {
  fieldName: string;
  presetOptions: string[];
  initialSelected?: string[];
}) {
  const customInitial = initialSelected.filter((v) => !presetOptions.includes(v));
  const [customTags, setCustomTags] = useState<string[]>(customInitial);
  const [newTag, setNewTag] = useState('');

  function addTag() {
    const value = newTag.trim();
    if (!value || customTags.includes(value)) return;
    setCustomTags([...customTags, value]);
    setNewTag('');
  }

  function removeTag(tag: string) {
    setCustomTags((prev) => prev.filter((t) => t !== tag));
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {presetOptions.map((option) => (
          <label key={option} className="flex items-center gap-2 text-sm text-white/70">
            <input
              type="checkbox"
              name={fieldName}
              value={option}
              defaultChecked={initialSelected.includes(option)}
              className="h-4 w-4 accent-brand-gold"
            />
            {option}
          </label>
        ))}
      </div>

      {customTags.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2">
          {customTags.map((tag) => (
            <span
              key={tag}
              className="flex items-center gap-1.5 rounded-full bg-brand-gold/10 px-3 py-1 text-sm text-gold-accent"
            >
              {/* كل ميزة مخصصة تُرسل كحقل مخفٍ بنفس اسم الحقل حتى تُحفظ مع الخيارات الجاهزة */}
              <input type="hidden" name={fieldName} value={tag} />
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="text-gold-accent/60 hover:text-red-400"
              >
                <X size={13} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div className="mt-3 flex gap-2">
        <input
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder="أضف ميزة أو خدمة مخصصة..."
          className="flex-1 rounded-lg border border-white/10 bg-surface-light px-3 py-2 text-sm outline-none focus:border-brand-gold"
        />
        <button
          type="button"
          onClick={addTag}
          className="flex items-center gap-1 rounded-lg border border-dashed border-white/20 px-3 py-2 text-sm text-white/60 hover:border-brand-gold hover:text-gold-accent"
        >
          <Plus size={16} />
          إضافة
        </button>
      </div>
    </div>
  );
}
