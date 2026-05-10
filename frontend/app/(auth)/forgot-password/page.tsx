'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Fraunces, DM_Sans } from 'next/font/google';
import api from '@/lib/api';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });
const dmSans   = DM_Sans({ subsets: ['latin'], weight: ['300', '400', '500', '600'] });

const inputBase: React.CSSProperties = {
  width: '100%', padding: '0.75rem 1rem', background: '#fff',
  border: '1.5px solid #e0dbd2', borderRadius: '12px',
  fontSize: '0.95rem', color: '#1c1c1c', outline: 'none', fontFamily: 'inherit',
};

export default function ForgotPasswordPage() {
  const [email, setEmail]     = useState('');
  const [sent, setSent]       = useState(false);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={`min-h-screen flex items-center justify-center px-4 ${dmSans.className}`} style={{ background: '#f8f4ee' }}>
      <div className="w-full max-w-[420px] bg-white rounded-2xl p-8" style={{ border: '1px solid #e0dbd2' }}>

        <h1 className={`text-2xl font-extrabold mb-1 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          {sent ? 'Check your inbox' : 'Reset Password'}
        </h1>

        {sent ? (
          <>
            <p className="text-sm mt-2 mb-6" style={{ color: '#6b7280', lineHeight: '1.6' }}>
              We sent a reset link to <strong>{email}</strong>. Check your inbox and follow the link to set a new password.
            </p>
            <Link href="/login" className="text-sm font-semibold" style={{ color: '#2a6b50' }}>
              ← Back to login
            </Link>
          </>
        ) : (
          <>
            <p className="text-sm mt-1 mb-6" style={{ color: '#6b7280' }}>
              Enter your email and we&apos;ll send you a reset link.
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-xl text-sm" style={{ background: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
                ⚠️ {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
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
                {loading ? 'Sending…' : 'Send reset link'}
              </button>
              <div className="text-center">
                <Link href="/login" className="text-sm font-semibold" style={{ color: '#2a6b50' }}>
                  ← Back to login
                </Link>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
