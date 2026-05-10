'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { clearAuth, getUser } from '@/lib/auth';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import NotificationBell from '@/components/notifications/NotificationBell';

export default function Navbar() {
  const router = useRouter();
  const user = getUser();

  function handleLogout() {
    clearAuth();
    router.push('/login');
  }

  return (
    <nav className="border-b bg-white px-4 py-3 flex items-center justify-between">
      <div className="flex items-center gap-6">
        <Link href="/dashboard" className="font-semibold text-slate-800">
          SkillsExchange
        </Link>
        <div className="hidden md:flex gap-4 text-sm">
          <Link href="/skills" className="text-slate-600 hover:text-slate-900">Browse Skills</Link>
          <Link href="/requests" className="text-slate-600 hover:text-slate-900">Requests</Link>
          <Link href="/sessions" className="text-slate-600 hover:text-slate-900">Sessions</Link>
          <Link href="/messages" className="text-slate-600 hover:text-slate-900">Messages</Link>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <NotificationBell />
        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 cursor-pointer">
            <Avatar className="h-8 w-8">
              <AvatarImage src={user?.image_url} />
              <AvatarFallback>{user?.username?.[0]?.toUpperCase()}</AvatarFallback>
            </Avatar>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => router.push(`/profile/${user?.id}`)}>
              My Profile
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push('/profile/edit')}>
              Edit Profile
            </DropdownMenuItem>
            {user?.role === 'admin' && (
              <DropdownMenuItem onClick={() => router.push('/admin/dashboard')}>
                Admin Panel
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={handleLogout} className="text-red-600">
              Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </nav>
  );
}
