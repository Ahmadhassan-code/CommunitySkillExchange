'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { Session } from '@/types';
import { getUser } from '@/lib/auth';
import StarRating from '@/components/reviews/StarRating';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

const inputBase: React.CSSProperties = {
  width: '100%', padding: '0.75rem 1rem', background: '#fff',
  border: '1.5px solid #e0dbd2', borderRadius: '12px',
  fontSize: '0.95rem', color: '#1c1c1c', outline: 'none', fontFamily: 'inherit',
  resize: 'vertical',
};

export default function ReviewPage() {
  const { id }  = useParams<{ id: string }>();
  const router  = useRouter();
  const [session,     setSession]     = useState<Session | null>(null);
  const [fetchError,  setFetchError]  = useState('');
  const [rating,      setRating]      = useState(0);
  const [comment,     setComment]     = useState('');
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [currentUser] = useState(() => getUser());

  useEffect(() => {
    api.get(`/sessions?filters[id][$eq]=${id}&populate[requester]=true&populate[provider]=true&pagination[limit]=1`)
      .then(r => {
        const items = r.data.data;
        if (!items?.length) { setFetchError('Failed to load session.'); return; }
        setSession(items[0]);
      })
      .catch(() => setFetchError('Failed to load session.'));
  }, [id]);

  if (!currentUser) return <div className="text-center py-10 text-red-500">You must be logged in.</div>;
  if (fetchError)   return <div className="text-center py-10 text-red-500">{fetchError}</div>;
  if (!session)     return <div className="text-center py-10" style={{ color: '#6b7280' }}>Loading…</div>;

  const reviewedUser = currentUser.id === session.requester?.id ? session.provider : session.requester;
  if (!reviewedUser) return <div className="text-center py-10 text-red-500">Could not determine who to review.</div>;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating === 0) { setError('Please select a rating'); return; }
    setLoading(true); setError('');
    try {
      await api.post('/reviews', { data: { session_id: Number(id), reviewed_user_id: reviewedUser?.id, rating, comment } });
      router.push('/sessions');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to submit review');
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-white rounded-2xl p-8" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
        <h1 className={`text-2xl font-extrabold mb-1 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          Leave a Review
        </h1>
        <p className="text-sm mb-6" style={{ color: '#6b7280' }}>for {reviewedUser?.username}</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: '#1a3d2b' }}>Rating</label>
            <StarRating value={rating} onChange={setRating} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Comment (optional)</label>
            <textarea rows={3} style={inputBase} value={comment}
              onChange={e => setComment(e.target.value)} placeholder="How was the exchange?"
              onFocus={e => { e.currentTarget.style.borderColor = '#2a6b50'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(42,107,80,.12)'; }}
              onBlur={e => { e.currentTarget.style.borderColor = '#e0dbd2'; e.currentTarget.style.boxShadow = 'none'; }}
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '.875rem', background: '#1a3d2b', color: '#fff',
              border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
              opacity: loading ? 0.75 : 1, boxShadow: '0 4px 20px rgba(26,61,43,.2)' }}>
            {loading ? 'Submitting…' : 'Submit Review'}
          </button>
        </form>
      </div>
    </div>
  );
}
