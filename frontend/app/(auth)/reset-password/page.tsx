'use client';
import { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Fraunces, DM_Sans } from 'next/font/google';
import api from '@/lib/api';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });
const dmSans   = DM_Sans({ subsets: ['latin'], weight: ['300', '400', '500', '600'] });

const inputBase: React.CSSProperties = {
  width: '100%', padding: '0.75rem 1rem', background: '#fff',
  border: '1.5px solid #e0dbd2', borderRadius: '12px',
  fontSize: '0.95rem', color: '#1c1c1c', outline: 'none', fontFamily: 'inherit',
};

function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const code   = params.get('code') || '';
  const [form, setForm]       = useState({ password: '', passwordConfirmation: '' });
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.passwordConfirmation) { setError('Passwords do not match'); return; }
    setError(''); setLoading(true);
    try {
      await api.post('/auth/reset-password', { ...form, code });
      router.push('/login?reset=1');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Reset failed. Link may have expired.');
    } finally { setLoading(false); }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 ${dmSans.className}`} style={{ background: '#f8f4ee' }}>
      <div className="w-full max-w-[420px] bg-white rounded-2xl p-8" style={{ border: '1px solid #e0dbd2' }}>
        <h1 className={`text-2xl font-extrabold mb-1 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          Set new password
        </h1>
        <p className="text-sm mt-1 mb-6" style={{ color: '#6b7280' }}>Choose a strong password for your account.</p>

        {error && (
          <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>New Password</label>
            <input
              type="password"
              value={form.password}
              onChange={e => setForm(f => ({ ...f, password: e.target.value }))}
              required
              minLength={6}
              placeholder="Enter new password"
              style={inputBase}
              onFocus={e => { e.currentTarget.style.borderColor = '#2a6b50'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(42,107,80,.12)'; }}
              onBlur={e => { e.currentTarget.style.borderColor = '#e0dbd2'; e.currentTarget.style.boxShadow = 'none'; }}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Confirm Password</label>
            <input
              type="password"
              value={form.passwordConfirmation}
              onChange={e => setForm(f => ({ ...f, passwordConfirmation: e.target.value }))}
              required
              placeholder="Re-enter new password"
              style={inputBase}
              onFocus={e => { e.currentTarget.style.borderColor = '#2a6b50'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(42,107,80,.12)'; }}
              onBlur={e => { e.currentTarget.style.borderColor = '#e0dbd2'; e.currentTarget.style.boxShadow = 'none'; }}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', padding: '.875rem', background: '#1a3d2b', color: '#fff',
              border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
              opacity: loading ? 0.75 : 1,
            }}
          >
            {loading ? 'Resetting…' : 'Reset password'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div style={{ minHeight: '100vh', background: '#f8f4ee' }} />}>
      <ResetForm />
    </Suspense>
  );
}
