import {
  FaWhatsapp,
  FaInstagram,
  FaTiktok,
  FaSnapchatGhost,
  FaMapMarkedAlt,
  FaFacebook,
  FaTwitter,
  FaYoutube,
  FaTelegram,
  FaLinkedin,
} from 'react-icons/fa';
import * as LucideIcons from 'lucide-react';
import { Link2 } from 'lucide-react';

/**
 * قائمة المنصات الجاهزة بأيقوناتها الرسمية. هذا هو المصدر الوحيد المستخدم
 * في نموذج إدارة روابط التواصل بلوحة الأدمن — عند إضافة منصة جديدة هنا
 * تظهر تلقائياً كخيار جاهز في كل مكان بالموقع.
 */
export const SOCIAL_PLATFORMS = [
  { key: 'whatsapp', label: 'واتساب', icon: FaWhatsapp, color: '#25D366' },
  { key: 'instagram', label: 'إنستقرام', icon: FaInstagram, color: '#E1306C' },
  { key: 'tiktok', label: 'تيك توك', icon: FaTiktok, color: '#000000' },
  { key: 'snapchat', label: 'سناب شات', icon: FaSnapchatGhost, color: '#FFFC00' },
  { key: 'google_maps', label: 'خرائط Google', icon: FaMapMarkedAlt, color: '#4285F4' },
  { key: 'facebook', label: 'فيسبوك', icon: FaFacebook, color: '#1877F2' },
  { key: 'twitter', label: 'X (تويتر)', icon: FaTwitter, color: '#000000' },
  { key: 'youtube', label: 'يوتيوب', icon: FaYoutube, color: '#FF0000' },
  { key: 'telegram', label: 'تيليجرام', icon: FaTelegram, color: '#26A5E4' },
  { key: 'linkedin', label: 'لينكدإن', icon: FaLinkedin, color: '#0A66C2' },
  { key: 'other', label: 'أخرى (أيقونة عامة)', icon: Link2, color: null },
] as const;

export type SocialPlatformKey = (typeof SOCIAL_PLATFORMS)[number]['key'];

/**
 * يحلّ أيقونة رابط تواصل من "مفتاح المنصة" المخزّن في قاعدة البيانات.
 * يدعم مفاتيح المنصات الجاهزة (whatsapp, instagram...) وأيضاً أي اسم أيقونة
 * من مكتبة Lucide (للتوافق مع الروابط القديمة أو أيقونات مخصصة مستقبلية).
 */
export function resolveSocialIcon(iconKey: string) {
  const platform = SOCIAL_PLATFORMS.find((p) => p.key === iconKey);
  if (platform) return platform.icon;

  const lucideIcon = (LucideIcons as any)[iconKey];
  if (lucideIcon) return lucideIcon;

  return Link2;
}

export function getSocialPlatformLabel(iconKey: string) {
  return SOCIAL_PLATFORMS.find((p) => p.key === iconKey)?.label ?? iconKey;
}
