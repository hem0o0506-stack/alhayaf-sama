'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Link2,
  FileText,
  Settings,
  Stethoscope,
  BarChart3,
  Award,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

const GROUPS = [
  {
    heading: 'الرئيسية',
    items: [
      { href: '/admin/dashboard', label: 'نظرة عامة', icon: LayoutDashboard },
      { href: '/admin/analytics', label: 'الإحصائيات', icon: BarChart3 },
    ],
  },
  {
    heading: 'إدارة العقارات',
    items: [{ href: '/admin/properties', label: 'العقارات', icon: Building2 }],
  },
  {
    heading: 'المحتوى والإعلانات',
    items: [
      { href: '/admin/content', label: 'إدارة المحتوى', icon: FileText },
      { href: '/admin/certifications', label: 'الاعتمادات والشهادات', icon: Award },
    ],
  },
  {
    heading: 'التواصل الاجتماعي',
    items: [{ href: '/admin/social-links', label: 'روابط التواصل', icon: Link2 }],
  },
  {
    heading: 'النظام',
    items: [
      { href: '/admin/settings', label: 'الإعدادات العامة والنصوص', icon: Settings },
      { href: '/admin/diagnostics', label: 'تشخيص النظام', icon: Stethoscope },
    ],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();
  const [open, setOpen] = useState(false);

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/admin/login');
    router.refresh();
  }

  const navContent = (
    <>
      <div className="mb-6 px-2 py-2 text-lg font-extrabold text-gold-accent">
        لوحة التحكم
      </div>

      <nav className="flex-1 space-y-5 overflow-y-auto">
        {GROUPS.map((group) => (
          <div key={group.heading}>
            <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wide text-white/30">
              {group.heading}
            </p>
            <div className="space-y-1">
              {group.items.map((link) => {
                const Icon = link.icon;
                const active = pathname?.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                      active
                        ? 'bg-brand-gold font-bold text-brand-black'
                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <Icon size={18} />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <button
        onClick={handleLogout}
        className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-400 hover:bg-red-400/10"
      >
        <LogOut size={18} />
        تسجيل الخروج
      </button>
    </>
  );

  return (
    <>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-surface-light px-4 py-3 md:hidden">
        <span className="font-extrabold text-gold-accent">لوحة التحكم</span>
        <button onClick={() => setOpen(true)} aria-label="فتح القائمة" className="text-white">
          <Menu size={24} />
        </button>
      </div>

      <aside className="hidden h-screen w-64 shrink-0 flex-col overflow-y-auto border-l border-white/10 bg-surface-light p-4 md:sticky md:top-0 md:flex">
        {navContent}
      </aside>

      {open && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/70" onClick={() => setOpen(false)} />
          <aside className="absolute right-0 top-0 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-l border-white/10 bg-surface-light p-4">
            <button
              onClick={() => setOpen(false)}
              aria-label="إغلاق القائمة"
              className="mb-2 self-start text-white/70 hover:text-white"
            >
              <X size={24} />
            </button>
            {navContent}
          </aside>
        </div>
      )}
    </>
  );
}
