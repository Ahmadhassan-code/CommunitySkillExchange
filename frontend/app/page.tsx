'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { isAuthenticated } from '@/lib/auth';
import { buttonVariants } from '@/components/ui/button';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated()) router.replace('/dashboard');
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <span className="font-semibold text-slate-800 text-lg">SkillsExchange</span>
        <div className="flex gap-3">
          <Link href="/login" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>Login</Link>
          <Link href="/register" className={buttonVariants({ size: 'sm' })}>Get Started</Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-16 space-y-6">
        <h1 className="text-4xl font-bold text-slate-900 max-w-xl">
          Exchange Skills, Not Money
        </h1>
        <p className="text-lg text-slate-500 max-w-md">
          Teach what you know. Learn what you don't. Connect with people in your community and trade skills for free.
        </p>
        <div className="flex gap-3 flex-wrap justify-center">
          <Link href="/register" className={buttonVariants({ size: 'lg' })}>Join the Community</Link>
          <Link href="/login" className={buttonVariants({ variant: 'outline', size: 'lg' })}>Sign In</Link>
        </div>
      </main>

      <footer className="border-t bg-white px-6 py-4 flex gap-6 justify-center text-sm text-slate-500">
        <Link href="/about" className="hover:text-slate-800">About</Link>
        <Link href="/faq" className="hover:text-slate-800">FAQ</Link>
        <Link href="/policies" className="hover:text-slate-800">Policies</Link>
      </footer>
    </div>
  );
}
