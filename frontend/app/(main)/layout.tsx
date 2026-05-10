'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Fraunces, DM_Sans } from 'next/font/google';
import AuthGuard from '@/components/shared/AuthGuard';
import { clearAuth, getUser } from '@/lib/auth';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });
const dmSans   = DM_Sans({ subsets: ['latin'], weight: ['300', '400', '500', '600'] });

const mainNav = [
  { href: '/dashboard',       label: 'Dashboard',     icon: '🏠' },
  { href: '/skills',          label: 'Browse Skills',  icon: '🔍' },
  { href: '/skills/offer/new',label: 'Offer a Skill',  icon: '✨' },
  { href: '/sessions',        label: 'Sessions',       icon: '📅' },
];

const communityNav = [
  { href: '/messages',      label: 'Messages',       icon: '💬' },
  { href: '/notifications', label: 'Notifications',  icon: '🔔' },
];

function NavLink({ href, label, icon, active }: { href: string; label: string; icon: string; active: boolean }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl mb-0.5 text-[0.875rem] font-medium transition-all ${
        active ? 'bg-white/10 text-white' : 'text-white/60 hover:bg-white/[0.07] hover:text-white'
      }`}
    >
      <span className="w-[22px] text-center text-base leading-none">{icon}</span>
      {label}
    </Link>
  );
}

function SectionLabel({ text }: { text: string }) {
  return (
    <p className="px-5 pt-4 pb-1 text-[10px] font-bold uppercase tracking-[0.08em] text-white/30">
      {text}
    </p>
  );
}

function UserSidebar() {
  const pathname = usePathname();
  const router   = useRouter();
  const user     = getUser();

  function handleLogout() {
    clearAuth();
    router.push('/login');
  }

  const initials  = user?.username?.[0]?.toUpperCase() ?? 'U';
  const profileHref = user?.id ? `/profile/${user.id}` : '/dashboard';

  return (
    <aside
      className={`w-[260px] fixed top-0 left-0 bottom-0 flex flex-col z-50 ${dmSans.className}`}
      style={{ background: '#1a3d2b' }}
    >
      {/* Logo */}
      <div className="px-6 py-5 pb-4 border-b border-white/[0.08]">
        <span className={`text-2xl font-extrabold text-white ${fraunces.className}`}>
          Skill<span style={{ color: '#e8a328' }}>Bridge</span>
        </span>
      </div>

      {/* Nav */}
      <div className="flex-1 overflow-y-auto py-2">
        <SectionLabel text="Main" />
        <nav className="px-3">
          {mainNav.map(({ href, label, icon }) => (
            <NavLink
              key={href} href={href} label={label} icon={icon}
              active={pathname === href || (href !== '/skills/offer/new' && pathname.startsWith(href + '/'))}
            />
          ))}
        </nav>

        <SectionLabel text="Community" />
        <nav className="px-3">
          {communityNav.map(({ href, label, icon }) => (
            <NavLink key={href} href={href} label={label} icon={icon}
              active={pathname === href || pathname.startsWith(href + '/')} />
          ))}
        </nav>

        <SectionLabel text="Account" />
        <nav className="px-3">
          <NavLink href={profileHref} label="My Profile" icon="👤" active={pathname === profileHref} />
          <NavLink href="/profile/edit" label="Settings" icon="⚙️" active={pathname === '/profile/edit'} />
        </nav>
      </div>

      {/* User footer */}
      <div className="px-5 py-4 border-t border-white/[0.07] flex items-center gap-3">
        <div
          className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
          style={{ background: '#e8a328', color: '#1a3d2b' }}
        >
          {initials}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white truncate">{user?.username ?? 'User'}</p>
          <p className="text-[11px]" style={{ color: 'rgba(255,255,255,0.35)' }}>Member</p>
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

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className={`flex min-h-screen ${dmSans.className}`} style={{ background: '#f0ece5' }}>
        <UserSidebar />
        <main className="flex-1 ml-[260px] p-8">{children}</main>
      </div>
    </AuthGuard>
  );
}
