'use client';
import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { SkillOffer } from '@/types';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

const inputBase: React.CSSProperties = {
  width: '100%', padding: '0.75rem 1rem', background: '#fff',
  border: '1.5px solid #e0dbd2', borderRadius: '12px',
  fontSize: '0.95rem', color: '#1c1c1c', outline: 'none', fontFamily: 'inherit',
};
const focusOn  = (e: React.FocusEvent<HTMLInputElement>) => {
  e.currentTarget.style.borderColor = '#2a6b50';
  e.currentTarget.style.boxShadow   = '0 0 0 3px rgba(42,107,80,.12)';
};
const focusOff = (e: React.FocusEvent<HTMLInputElement>) => {
  e.currentTarget.style.borderColor = '#e0dbd2';
  e.currentTarget.style.boxShadow   = 'none';
};

function BookForm() {
  const router      = useRouter();
  const params      = useSearchParams();
  const offerId     = params.get('offerId');
  const providerId  = params.get('providerId');
  const [offer,         setOffer]         = useState<SkillOffer | null>(null);
  const [proposedDate,  setProposedDate]  = useState('');
  const [loading,       setLoading]       = useState(false);
  const [error,         setError]         = useState('');

  useEffect(() => {
    if (offerId)
      api.get(`/skill-offers?filters[id][$eq]=${offerId}&populate=user&pagination[limit]=1`)
        .then(r => setOffer(r.data.data?.[0] ?? null))
        .catch(console.error);
  }, [offerId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError('');
    try {
      await api.post('/sessions', { data: { skill_offer_id: offerId, provider_id: providerId, proposed_date: proposedDate } });
      router.push('/sessions');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Booking failed');
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-2xl p-8" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
        <h1 className={`text-2xl font-extrabold mb-1 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          Book Session
        </h1>
        {offer && <p className="text-sm mb-6" style={{ color: '#6b7280' }}>for: {offer.title}</p>}
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>
              Proposed date &amp; time
            </label>
            <input type="datetime-local" style={inputBase}
              value={proposedDate} onChange={e => setProposedDate(e.target.value)}
              required min={new Date().toISOString().slice(0, 16)}
              onFocus={focusOn} onBlur={focusOff} />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '.875rem', background: '#1a3d2b', color: '#fff',
              border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
              opacity: loading ? 0.75 : 1, boxShadow: '0 4px 20px rgba(26,61,43,.2)' }}>
            {loading ? 'Sending request…' : 'Send booking request'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function NewSessionPage() {
  return (
    <Suspense fallback={<p className="text-sm text-center py-10" style={{ color: '#6b7280' }}>Loading…</p>}>
      <BookForm />
    </Suspense>
  );
}
