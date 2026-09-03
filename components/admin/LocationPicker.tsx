'use client';

import { useEffect, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Search, MapPin, Loader2, X } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

const goldIcon = L.divIcon({
  className: '',
  html: `<div style="width:28px;height:28px;transform:translate(-6px,-24px)">
    <svg viewBox="0 0 24 24" fill="#D4AF37" stroke="#0F1B2D" stroke-width="1">
      <path d="M12 0C7.6 0 4 3.6 4 8c0 5.4 7 15.5 7.3 16 .2.3.6.5 1 .5s.8-.2 1-.5C13.7 23.5 20 13.4 20 8c0-4.4-3.6-8-8-8z"/>
    </svg>
  </div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
});

const DEFAULT_CENTER: [number, number] = [24.7136, 46.6753]; // الرياض كنقطة بداية افتراضية

function ClickHandler({ onPick }: { onPick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

function FlyTo({ position }: { position: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.flyTo(position, 15, { duration: 1 });
  }, [position, map]);
  return null;
}

export default function LocationPicker({
  initialLat,
  initialLng,
  onResolved,
}: {
  initialLat?: number | null;
  initialLng?: number | null;
  /** يُستدعى بعد تحديد الموقع (بالضغط على الخريطة أو اختيار نتيجة بحث)
   * بالمدينة والحي المُستخرجَين تلقائياً من الإحداثيات — تبقى الخانات
   * قابلة للتعديل يدوياً من المستخدم بعد ذلك. */
  onResolved?: (city: string, district: string) => void;
}) {
  const hasInitial = !!(initialLat && initialLng);
  const [position, setPosition] = useState<[number, number] | null>(
    hasInitial ? [Number(initialLat), Number(initialLng)] : null
  );
  const [search, setSearch] = useState('');
  const [searching, setSearching] = useState(false);
  const [results, setResults] = useState<{ name: string; lat: number; lng: number }[]>([]);

  useEffect(() => {
    delete (L.Icon.Default.prototype as any)._getIconUrl;
  }, []);

  const handlePick = useCallback(
    (lat: number, lng: number) => {
      setPosition([lat, lng]);
      setResults([]);
      reverseGeocode(lat, lng);
    },
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );

  async function reverseGeocode(lat: number, lng: number) {
    if (!onResolved) return;
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&accept-language=ar&zoom=16`
      );
      const data = await res.json();
      const addr = data?.address ?? {};
      const city: string = addr.city || addr.town || addr.county || addr.state || '';
      const district: string =
        addr.suburb || addr.neighbourhood || addr.quarter || addr.city_district || '';
      if (city || district) {
        onResolved(city, district);
      }
    } catch {
      // فشل استخراج العنوان لا يجب أن يعطّل تحديد الموقع نفسه — المستخدم
      // يستطيع كتابة المدينة والحي يدوياً في كل الأحوال
    }
  }

  async function handleSearch(query: string) {
    if (!query.trim()) return;
    setSearching(true);
    try {
      // بحث مجاني عن العناوين عبر OpenStreetMap Nominatim — بدون أي مفتاح API
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query + ' السعودية'
        )}&limit=5&accept-language=ar`
      );
      const data = await res.json();
      setResults(
        data.map((d: any) => ({
          name: d.display_name,
          lat: parseFloat(d.lat),
          lng: parseFloat(d.lon),
        }))
      );
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }

  function selectResult(r: { lat: number; lng: number }) {
    setPosition([r.lat, r.lng]);
    setResults([]);
    setSearch('');
    reverseGeocode(r.lat, r.lng);
  }

  return (
    <div>
      {/* حقول مخفية تُرسل مع النموذج تلقائياً */}
      <input type="hidden" name="latitude" value={position?.[0] ?? ''} />
      <input type="hidden" name="longitude" value={position?.[1] ?? ''} />

      <div className="relative mb-3">
        {/* ملاحظة مهمة: هذا ليس عنصر <form> عمداً — لأن هذا المكوّن يُستخدم
            داخل نموذج إضافة/تعديل العقار الرئيسي، ونماذج HTML المتداخلة
            (form داخل form) غير صالحة ويتسبب سلوكها في المتصفح بإرسال
            النموذج الخارجي بالكامل وإعادة تحميل الصفحة عند الضغط على "بحث" —
            وهذا بالضبط سبب المشكلة السابقة. الزر هنا type="button" عادي
            ويستدعي البحث مباشرة بدون أي Submit. */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSearch(search);
                }
              }}
              placeholder="ابحث عن حي أو مدينة... مثال: حي النقرة حائل"
              className="w-full rounded-lg border border-white/10 bg-surface-light py-2.5 pr-10 pl-4 text-sm outline-none focus:border-brand-gold"
            />
          </div>
          <button
            type="button"
            onClick={() => handleSearch(search)}
            disabled={searching}
            className="rounded-lg bg-brand-gold px-4 text-sm font-bold text-brand-black disabled:opacity-50"
          >
            {searching ? <Loader2 size={16} className="animate-spin" /> : 'بحث'}
          </button>
        </div>

        {results.length > 0 && (
          <div className="absolute z-[1000] mt-1 w-full overflow-hidden rounded-lg border border-white/10 bg-surface-light shadow-lg">
            {results.map((r, i) => (
              <button
                key={i}
                type="button"
                onClick={() => selectResult(r)}
                className="flex w-full items-start gap-2 border-b border-white/5 p-3 text-right text-xs text-white/80 last:border-0 hover:bg-white/5"
              >
                <MapPin size={14} className="mt-0.5 shrink-0 text-gold-accent" />
                {r.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="h-72 overflow-hidden rounded-xl border border-white/10">
        <MapContainer
          center={position ?? DEFAULT_CENTER}
          zoom={position ? 15 : 6}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={handlePick} />
          {position && <FlyTo position={position} />}
          {position && <Marker position={position} icon={goldIcon} />}
        </MapContainer>
      </div>

      <div className="mt-2 flex items-center justify-between text-xs text-white/50">
        <span>
          {position
            ? `📍 تم تحديد الموقع (${position[0].toFixed(5)}, ${position[1].toFixed(5)})`
            : 'ابحث عن الحي، أو اضغط مباشرة على الخريطة لتحديد موقع العقار'}
        </span>
        {position && (
          <button
            type="button"
            onClick={() => setPosition(null)}
            className="flex items-center gap-1 text-red-400 hover:text-red-300"
          >
            <X size={13} />
            إزالة التحديد
          </button>
        )}
      </div>
    </div>
  );
}
