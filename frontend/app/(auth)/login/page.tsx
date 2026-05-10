'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Fraunces, DM_Sans } from 'next/font/google';
import api from '@/lib/api';
import { saveAuth } from '@/lib/auth';
import { AuthResponse, User } from '@/types';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });
const dmSans   = DM_Sans({ subsets: ['latin'], weight: ['300', '400', '500', '600'] });

const inputBase: React.CSSProperties = {
  width: '100%', padding: '0.75rem 1rem',
  background: '#fff', border: '1.5px solid #e0dbd2',
  borderRadius: '12px', fontSize: '0.95rem',
  color: '#1c1c1c', outline: 'none', fontFamily: 'inherit',
  transition: 'border-color .2s, box-shadow .2s',
};

function StyledInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      style={inputBase}
      onFocus={e => {
        e.currentTarget.style.borderColor = '#2a6b50';
        e.currentTarget.style.boxShadow  = '0 0 0 3px rgba(42,107,80,.12)';
      }}
      onBlur={e => {
        e.currentTarget.style.borderColor = '#e0dbd2';
        e.currentTarget.style.boxShadow  = 'none';
      }}
    />
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm]     = useState({ identifier: '', password: '' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post<AuthResponse>('/auth/local', form);

      const meRes = await api.get('/users/me', {
        headers: { Authorization: `Bearer ${data.jwt}` },
      });
      const rawUser = meRes.data;

      let isAdminUser = false;
      try {
        await api.get('/admin-stats', { headers: { Authorization: `Bearer ${data.jwt}` } });
        isAdminUser = true;
      } catch {
        isAdminUser = false;
      }

      const normalizedUser: User = { ...rawUser, role: isAdminUser ? 'admin' : 'user' };
      saveAuth(data.jwt, normalizedUser);
      router.push(isAdminUser ? '/admin/dashboard' : '/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`min-h-screen flex ${dmSans.className}`} style={{ background: '#f8f4ee' }}>

      {/* ── Left panel ── */}
      <div
        className="hidden md:flex w-[44%] flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #1a3d2b 0%, #2a6b50 100%)' }}
      >
        {/* Decorative glow */}
        <div
          className="absolute pointer-events-none rounded-full"
          style={{
            bottom: '-80px', left: '-80px',
            width: '500px', height: '500px',
            background: 'radial-gradient(circle, rgba(76,175,120,.2), transparent 70%)',
          }}
        />

        {/* Logo */}
        <span className={`text-[1.8rem] font-extrabold text-white ${fraunces.className}`}>
          Skill<span style={{ color: '#e8a328' }}>Bridge</span>
        </span>

        {/* Centre illustration */}
        <div className="relative z-10 text-center">
          <div className="text-8xl mb-8" style={{ filter: 'drop-shadow(0 8px 24px rgba(0,0,0,.2))' }}>🤝</div>
          <h2 className={`text-[2rem] font-extrabold text-white mb-3 leading-tight ${fraunces.className}`}>
            Welcome back to your community
          </h2>
          <p style={{ color: 'rgba(255,255,255,.6)', fontSize: '.95rem', lineHeight: '1.7' }}>
            Log in to browse skills, manage your listings, and connect with learners and teachers.
          </p>
        </div>

        {/* Testimonial */}
        <div
          className="relative z-10 rounded-2xl p-5"
          style={{ background: 'rgba(255,255,255,.08)', border: '1px solid rgba(255,255,255,.12)' }}
        >
          <p className="italic mb-3" style={{ fontSize: '.9rem', color: 'rgba(255,255,255,.8)', lineHeight: '1.6' }}>
            "I learned Python in 3 weeks by trading guitar lessons. SkillBridge changed how I think about learning!"
          </p>
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
              style={{ background: '#e8a328', color: '#1a3d2b' }}
            >S</div>
            <div>
              <p className="text-sm font-semibold text-white">Sara Malik</p>
              <p className="text-xs" style={{ color: 'rgba(255,255,255,.5)' }}>Member since 2024</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-[420px]">

          <div className="mb-8">
            <h1 className={`text-[2rem] font-extrabold mb-1 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
              Sign In
            </h1>
            <p className="text-sm" style={{ color: '#6b7280' }}>
              New to SkillBridge?{' '}
              <Link href="/register" className="font-semibold" style={{ color: '#2a6b50' }}>
                Create an account
              </Link>
            </p>
          </div>

          {error && (
            <div
              className="mb-5 p-3 rounded-xl text-sm"
              style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}
            >
              ⚠️ {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>
                Email or Username
              </label>
              <StyledInput
                type="text"
                placeholder="you@example.com"
                value={form.identifier}
                onChange={e => setForm(f => ({ ...f, identifier: e.target.value }))}
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>
                Password
              </label>
              <StyledInput
                type="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
              />
            </div>

            <div className="flex justify-end">
              <Link href="/forgot-password" className="text-xs font-semibold" style={{ color: '#2a6b50' }}>
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full font-semibold transition-all"
              style={{
                padding: '.875rem', background: '#1a3d2b', color: '#fff',
                border: 'none', borderRadius: '12px', fontSize: '1rem',
                cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
                boxShadow: '0 4px 20px rgba(26,61,43,.25)',
                opacity: loading ? 0.75 : 1,
              }}
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}
