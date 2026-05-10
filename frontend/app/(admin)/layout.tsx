'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Fraunces, DM_Sans } from 'next/font/google';
import RoleGuard from '@/components/shared/RoleGuard';
import { clearAuth, getUser } from '@/lib/auth';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['300', '600', '800'] });
const dmSans = DM_Sans({ subsets: ['latin'], weight: ['300', '400', '500', '600'] });

const navItems = [
  { href: '/admin/dashboard', label: 'Dashboard',       icon: '📊' },
  { href: '/admin/users',     label: 'Users',            icon: '👥' },
  { href: '/admin/skills',    label: 'Skill Moderation', icon: '✨' },
  { href: '/admin/reports',   label: 'Reports',          icon: '🚩' },
  { href: '/admin/categories',label: 'Categories',       icon: '🏷️' },
  { href: '/admin/content',   label: 'Site Content',     icon: '📝' },
];

function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = getUser();

  function handleLogout() {
    clearAuth();
    router.push('/login');
  }

  const initials = user?.username?.[0]?.toUpperCase() ?? 'A';

  return (
    <aside
      className={`w-[260px] fixed top-0 left-0 bottom-0 flex flex-col z-50 ${dmSans.className}`}
      style={{ background: '#0e2218' }}
    >
      {/* Logo */}
      <div className="px-6 py-5 pb-4 border-b border-white/[0.07]">
        <span className={`text-2xl font-extrabold text-white ${fraunces.className}`}>
          Skill<span style={{ color: '#e8a328' }}>Bridge</span>
        </span>
        <span
          className="ml-2 text-white text-[10px] font-bold px-2 py-0.5 rounded align-middle"
          style={{ background: '#dc2626' }}
        >
          ADMIN
        </span>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto py-2">
        <p className="px-5 pt-3 pb-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white/30">
          Overview
        </p>
        <nav className="px-3">
          {navItems.map(({ href, label, icon }) => {
            const active = pathname === href || pathname.startsWith(href + '/');
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 text-[0.875rem] font-medium transition-all ${
                  active
                    ? 'bg-white/10 text-white'
                    : 'text-white/60 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <span className="w-[22px] text-center text-base leading-none">{icon}</span>
                {label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* User + logout */}
      <div className="px-5 py-4 border-t border-white/[0.07] flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
          style={{ background: '#dc2626' }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{user?.username ?? 'Admin'}</p>
          <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>Super Admin</p>
        </div>
        <button
          onClick={handleLogout}
          title="Logout"
          className="text-lg transition-colors text-white/30 hover:text-white"
        >
          ⏻
        </button>
      </div>
    </aside>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <RoleGuard>
      <div className={`flex min-h-screen ${dmSans.className}`} style={{ background: '#f0ece5' }}>
        <AdminSidebar />
        <div className="flex-1 flex flex-col ml-[260px]">
          {/* Topbar */}
          <div className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between sticky top-0 z-40">
            <div>
              <h1
                className={`text-[1.1rem] font-extrabold ${fraunces.className}`}
                style={{ color: '#1a3d2b' }}
              >
                Admin Control Panel
              </h1>
              <p className="text-xs text-slate-400 mt-0.5">SkillBridge · Community Platform Management</p>
            </div>
          </div>
          <main className="flex-1 p-8">{children}</main>
        </div>
      </div>
    </RoleGuard>
  );
}
