'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Fraunces, DM_Sans } from 'next/font/google';
import api from '@/lib/api';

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

const features = [
  { icon: '🎓', text: 'Learn from real people, not just videos' },
  { icon: '🤝', text: 'Exchange skills — no money needed' },
  { icon: '🌍', text: 'Connect locally or online worldwide' },
  { icon: '⭐', text: 'Build your verified skill reputation' },
];

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm]       = useState({ username: '', email: '', password: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/auth/local/register', form);
      setSuccess(true);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className={`min-h-screen flex items-center justify-center px-4 ${dmSans.className}`} style={{ background: '#f8f4ee' }}>
        <div className="bg-white rounded-3xl p-12 text-center max-w-md w-full" style={{ boxShadow: '0 8px 40px rgba(26,61,43,.12)' }}>
          <div className="text-6xl mb-4">🎉</div>
          <h3 className={`text-[1.8rem] font-extrabold mb-2 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
            Welcome aboard!
          </h3>
          <p className="text-sm mb-6" style={{ color: '#6b7280', lineHeight: '1.6' }}>
            Your account has been created. Check your email at <strong>{form.email}</strong> for a verification link.
          </p>
          <Link
            href="/login"
            className="inline-block font-semibold px-8 py-3 rounded-full transition-all"
            style={{ background: '#1a3d2b', color: '#fff', fontSize: '.95rem' }}
          >
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen flex ${dmSans.className}`} style={{ background: '#f8f4ee' }}>

      {/* ── Left panel ── */}
      <div
        className="hidden md:flex w-[44%] flex-col justify-between p-12 relative overflow-hidden"
        style={{ background: 'linear-gradient(160deg, #1a3d2b 0%, #2a6b50 100%)' }}
      >
        <div
          className="absolute pointer-events-none rounded-full"
          style={{
            bottom: '-100px', right: '-100px',
            width: '400px', height: '400px',
            background: 'radial-gradient(circle, rgba(76,175,120,.25), transparent 70%)',
          }}
        />
        <div
          className="absolute pointer-events-none rounded-full"
          style={{
            top: '-60px', left: '-60px',
            width: '300px', height: '300px',
            background: 'radial-gradient(circle, rgba(232,163,40,.15), transparent 70%)',
          }}
        />

        {/* Logo */}
        <span className={`text-[1.8rem] font-extrabold text-white relative z-10 ${fraunces.className}`}>
          Skill<span style={{ color: '#e8a328' }}>Bridge</span>
        </span>

        {/* Content */}
        <div className="relative z-10">
          <h2 className={`text-[2.4rem] font-extrabold text-white leading-tight mb-4 ${fraunces.className}`}>
            Join a community of <em className="not-italic" style={{ color: 'rgba(255,255,255,.7)' }}>skilled people</em>
          </h2>
          <p className="mb-8" style={{ color: 'rgba(255,255,255,.6)', fontSize: '.95rem', lineHeight: '1.7' }}>
            Create your free account and start exchanging skills with thousands of community members.
          </p>
          <div className="space-y-3">
            {features.map(f => (
              <div key={f.text} className="flex items-center gap-3" style={{ color: 'rgba(255,255,255,.8)', fontSize: '.9rem' }}>
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-base flex-shrink-0"
                  style={{ background: 'rgba(255,255,255,.12)' }}
                >
                  {f.icon}
                </div>
                {f.text}
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs" style={{ color: 'rgba(255,255,255,.35)' }}>
          © 2025 SkillBridge. Free to join.
        </p>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center px-8 py-12">
        <div className="w-full max-w-[480px]">

          <div className="mb-8">
            <h1 className={`text-[2rem] font-extrabold mb-1 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
              Create Account
            </h1>
            <p className="text-sm" style={{ color: '#6b7280' }}>
              Already have an account?{' '}
              <Link href="/login" className="font-semibold" style={{ color: '#2a6b50' }}>Sign in</Link>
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
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Username</label>
              <StyledInput
                placeholder="e.g. ahmadhassan"
                value={form.username}
                onChange={e => setForm(f => ({ ...f, username: e.target.value }))}
                required
                minLength={3}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Email Address</label>
              <StyledInput
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Password</label>
              <StyledInput
                type="password"
                placeholder="Create a strong password (min 6 chars)"
                value={form.password}
                onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full font-semibold"
              style={{
                padding: '.875rem', background: '#1a3d2b', color: '#fff',
                border: 'none', borderRadius: '12px', fontSize: '1rem',
                cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
                boxShadow: '0 4px 20px rgba(26,61,43,.25)',
                opacity: loading ? 0.75 : 1, marginTop: '.25rem',
              }}
            >
              {loading ? 'Creating account…' : 'Create My Account'}
            </button>

          </form>
        </div>
      </div>
    </div>
  );
}
