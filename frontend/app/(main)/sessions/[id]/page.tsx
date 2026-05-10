'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { Session } from '@/types';
import { getUser } from '@/lib/auth';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

const statusStyle: Record<string, { bg: string; color: string }> = {
  proposed:  { bg: '#fef3d8', color: '#e8a328' },
  confirmed: { bg: '#dbeafe', color: '#1d4ed8' },
  completed: { bg: '#dcfce7', color: '#16a34a' },
  cancelled: { bg: '#fee2e2', color: '#dc2626' },
  reviewed:  { bg: '#f3f4f6', color: '#6b7280' },
};

const POPULATE = 'populate[requester]=true&populate[provider]=true&populate[skill_offer]=true';

export default function SessionDetailPage() {
  const { id }   = useParams<{ id: string }>();
  const [session, setSession] = useState<Session | null>(null);
  const [error,   setError]   = useState('');
  const [acting,  setActing]  = useState(false);
  const [currentUser] = useState(() => getUser());

  useEffect(() => {
    api.get(`/sessions?filters[id][$eq]=${id}&${POPULATE}&pagination[limit]=1`)
      .then(r => {
        const items = r.data.data;
        if (!items?.length) { setError('Session not found.'); return; }
        setSession(items[0]);
      })
      .catch(() => setError('Session not found.'));
  }, [id]);

  async function doAction(endpoint: string) {
    setActing(true); setError('');
    try {
      await api.put(`/sessions/${id}/${endpoint}`);
      const r = await api.get(`/sessions?filters[id][$eq]=${id}&${POPULATE}&pagination[limit]=1`);
      setSession(r.data.data[0]);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Action failed');
    } finally { setActing(false); }
  }

  if (error && !session) return <div className="text-center py-10 text-red-500">{error}</div>;
  if (!session)          return <div className="text-center py-10" style={{ color: '#6b7280' }}>Loading…</div>;

  const isRequester = currentUser?.id === session.requester?.id;
  const isProvider  = currentUser?.id === session.provider?.id;
  const s = statusStyle[session.session_status] ?? { bg: '#f3f4f6', color: '#6b7280' };

  const btnPrimary: React.CSSProperties = { padding: '.6rem 1.4rem', background: '#1a3d2b', color: '#fff',
    border: 'none', borderRadius: '10px', fontSize: '.875rem', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' };
  const btnDanger:  React.CSSProperties = { ...btnPrimary, background: '#dc2626' };
  const btnOutline: React.CSSProperties = { ...btnPrimary, background: '#fff', color: '#1a3d2b',
    border: '1.5px solid #e0dbd2' };
  const btnSecondary: React.CSSProperties = { ...btnPrimary, background: '#f8f4ee', color: '#1a3d2b' };

  return (
    <div className="max-w-xl mx-auto bg-white rounded-2xl p-8 space-y-5"
      style={{ border: '1px solid rgba(26,61,43,.06)' }}>
      <div className="flex justify-between items-start">
        <h1 className={`text-xl font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          {session.skill_offer?.title || 'Skill Exchange Session'}
        </h1>
        <span className="text-sm px-3 py-1 rounded-full font-medium ml-3 flex-shrink-0"
          style={{ background: s.bg, color: s.color }}>{session.session_status}</span>
      </div>

      <div className="space-y-1.5 text-sm" style={{ color: '#6b7280' }}>
        <p><span className="font-semibold" style={{ color: '#1a3d2b' }}>Date:</span>{' '}
          {session.proposed_date ? new Date(session.proposed_date).toLocaleString('en-GB') : '—'}
        </p>
        <p><span className="font-semibold" style={{ color: '#1a3d2b' }}>Provider:</span>{' '}
          <Link href={`/profile/${session.provider?.id}`} className="hover:underline" style={{ color: '#2a6b50' }}>
            {session.provider?.username}
          </Link>
        </p>
        <p><span className="font-semibold" style={{ color: '#1a3d2b' }}>Requester:</span>{' '}
          <Link href={`/profile/${session.requester?.id}`} className="hover:underline" style={{ color: '#2a6b50' }}>
            {session.requester?.username}
          </Link>
        </p>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}

      <div className="flex flex-wrap gap-2 pt-2">
        {session.session_status === 'proposed' && isProvider && (
          <>
            <button style={btnPrimary} onClick={() => doAction('accept')} disabled={acting}>Accept</button>
            <button style={btnDanger}  onClick={() => doAction('reject')} disabled={acting}>Reject</button>
          </>
        )}
        {['proposed', 'confirmed'].includes(session.session_status) && (isRequester || isProvider) && (
          <button style={btnOutline} onClick={() => doAction('cancel')} disabled={acting}>Cancel</button>
        )}
        {session.session_status === 'confirmed' && (isRequester || isProvider) && (
          <button style={btnSecondary} onClick={() => doAction('complete')} disabled={acting}>Mark Complete</button>
        )}
        {session.session_status === 'completed' && (isRequester || isProvider) && (
          <Link href={`/sessions/${id}/review`}
            style={{ ...btnPrimary, textDecoration: 'none', display: 'inline-block' }}>
            Leave Review
          </Link>
        )}
      </div>
    </div>
  );
}
