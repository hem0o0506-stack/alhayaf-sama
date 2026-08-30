'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Tag,
  Link2,
  FileText,
  Settings,
  Stethoscope,
  BarChart3,
  Award,
  LogOut,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const LINKS = [
  { href: '/admin/dashboard', label: 'نظرة عامة', icon: LayoutDashboard },
  { href: '/admin/properties', label: 'العقارات', icon: Building2 },
  { href: '/admin/offers', label: 'العروض', icon: Tag },
  { href: '/admin/social-links', label: 'روابط التواصل', icon: Link2 },
  { href: '/admin/content', label: 'إدارة المحتوى', icon: FileText },
  { href: '/admin/certifications', label: 'الاعتمادات', icon: Award },
  { href: '/admin/analytics', label: 'الإحصائيات', icon: BarChart3 },
  { href: '/admin/settings', label: 'الإعدادات', icon: Settings },
  { href: '/admin/diagnostics', label: 'تشخيص النظام', icon: Stethoscope },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  }

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-l border-white/10 bg-brand-black-light p-4">
      <div className="mb-8 px-2 py-2 text-lg font-extrabold text-brand-gold">
        لوحة التحكم
      </div>

      <nav className="flex-1 space-y-1">
        {LINKS.map((link) => {
          const Icon = link.icon;
          const active = pathname?.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                active
                  ? 'bg-brand-gold text-brand-black font-bold'
                  : 'text-white/70 hover:bg-white/5 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {link.label}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={handleLogout}
        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-400/10"
      >
        <LogOut size={18} />
        تسجيل الخروج
      </button>
    </aside>
  );
}
