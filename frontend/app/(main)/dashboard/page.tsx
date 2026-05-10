'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

interface SkillOfferItem  { id: number; title: string; status: 'pending' | 'approved' | 'rejected'; category: string; }
interface SessionItem     { id: number; proposed_date: string; skill_offer: { title: string } | null; status: string; }
interface SkillRequestItem{ id: number; title: string; category: string; }
interface InboxItem       { user: { id: number; username: string }; lastMessage: { content: string; timestamp: string; is_read: boolean }; }

const statusBadge: Record<string, { bg: string; color: string }> = {
  pending:  { bg: '#fef3d8', color: '#e8a328' },
  approved: { bg: '#dcfce7', color: '#16a34a' },
  rejected: { bg: '#fee2e2', color: '#dc2626' },
};

export default function DashboardPage() {
  const [currentUser]    = useState(() => getUser());
  const [skillOffers,    setSkillOffers]    = useState<SkillOfferItem[]>([]);
  const [sessions,       setSessions]       = useState<SessionItem[]>([]);
  const [skillRequests,  setSkillRequests]  = useState<SkillRequestItem[]>([]);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [loading,        setLoading]        = useState(true);
  const [error,          setError]          = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser?.id) { setLoading(false); return; }
    const userId = currentUser.id;

    Promise.all([
      api.get<{ data: SkillOfferItem[] }>(
        `/skill-offers?filters[user][id][$eq]=${userId}&sort=createdAt:desc&pagination[limit]=5`
      ),
      api.get<{ data: SessionItem[] }>('/sessions/upcoming'),
      api.get<{ data: SkillRequestItem[] }>(
        `/skill-requests?filters[user][id][$eq]=${userId}&sort=createdAt:desc&pagination[limit]=5`
      ),
      api.get<{ data: InboxItem[] }>('/messages/inbox'),
    ])
      .then(([offersRes, sessionsRes, requestsRes, inboxRes]) => {
        setSkillOffers(offersRes.data.data);
        setSessions(sessionsRes.data.data);
        setSkillRequests(requestsRes.data.data);
        setUnreadMessages(inboxRes.data.data.filter(i => !i.lastMessage?.is_read).length);
      })
      .catch(() => setError('Failed to load dashboard data. Please try again.'))
      .finally(() => setLoading(false));
  }, [currentUser?.id]);

  const stats = [
    { icon: '🎓', bg: '#e8f5ee', num: skillOffers.length,  label: 'Skills Offered'    },
    { icon: '📅', bg: '#fef3d8', num: sessions.length,     label: 'Upcoming Sessions' },
    { icon: '💬', bg: '#dbeafe', num: unreadMessages,      label: 'Unread Messages'   },
    { icon: '📋', bg: '#f0e8ff', num: skillRequests.length,label: 'Skill Requests'    },
  ];

  return (
    <div>
      {/* Welcome banner */}
      <div
        className="rounded-2xl p-7 mb-6 flex items-center justify-between overflow-hidden relative"
        style={{ background: 'linear-gradient(135deg, #1a3d2b 0%, #2a6b50 100%)' }}
      >
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-8xl opacity-[.15] pointer-events-none select-none">
          🌿
        </div>
        <div className="relative z-10">
          <h2 className={`text-2xl font-extrabold text-white mb-1 ${fraunces.className}`}>
            Good morning, {currentUser?.username ?? 'there'}! 👋
          </h2>
          <p style={{ color: 'rgba(255,255,255,.65)', fontSize: '.9rem' }}>
            {loading ? 'Loading your activity…' : (
              [
                unreadMessages > 0 && `${unreadMessages} unread message${unreadMessages !== 1 ? 's' : ''}`,
                sessions.length > 0 && `${sessions.length} upcoming session${sessions.length !== 1 ? 's' : ''}`,
              ].filter(Boolean).join(' · ') || 'Welcome back to your dashboard.'
            )}
          </p>
        </div>
        <Link
          href="/skills/offer/new"
          className="relative z-10 font-bold text-sm px-5 py-2.5 rounded-full transition-transform hover:scale-105 whitespace-nowrap"
          style={{ background: '#fff', color: '#1a3d2b' }}
        >
          + Offer a New Skill
        </Link>
      </div>

      {loading && <p className="text-sm mb-6" style={{ color: '#6b7280' }}>Loading dashboard…</p>}
      {error   && <p className="text-sm text-red-600 mb-6">{error}</p>}

      {!loading && !error && (
        <>
          {/* Stats row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {stats.map(s => (
              <div
                key={s.label}
                className="bg-white rounded-2xl p-5 flex items-center gap-4"
                style={{ border: '1px solid rgba(26,61,43,.06)' }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{ background: s.bg }}
                >
                  {s.icon}
                </div>
                <div>
                  <p className={`text-2xl font-extrabold leading-none ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
                    {s.num}
                  </p>
                  <p className="text-xs mt-0.5" style={{ color: '#6b7280' }}>{s.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Panels grid */}
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-5">

            {/* My Skill Offers */}
            <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
              <div className="flex items-center justify-between mb-5">
                <h3 className={`text-base font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
                  My Skill Listings
                </h3>
                <Link href="/skills/offer/new" className="text-sm font-semibold" style={{ color: '#2a6b50' }}>
                  + Add New
                </Link>
              </div>

              {skillOffers.length === 0 ? (
                <p className="text-sm" style={{ color: '#6b7280' }}>No skill offers yet.</p>
              ) : (
                <div>
                  {skillOffers.map((offer, i) => {
                    const badge = statusBadge[offer.status] ?? { bg: '#f3f4f6', color: '#6b7280' };
                    return (
                      <div
                        key={offer.id}
                        className="flex items-center gap-3 py-3"
                        style={{ borderBottom: i < skillOffers.length - 1 ? '1px solid #f5f2ee' : 'none' }}
                      >
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
                          style={{ background: '#f8f4ee' }}
                        >✨</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold truncate" style={{ color: '#1a3d2b' }}>{offer.title}</p>
                          <p className="text-xs mt-0.5" style={{ color: '#6b7280' }}>{offer.category}</p>
                        </div>
                        <span
                          className="text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap"
                          style={{ background: badge.bg, color: badge.color }}
                        >
                          {offer.status}
                        </span>
                      </div>
                    );
                  })}
                  <Link href="/skills" className="text-sm font-semibold mt-4 inline-block" style={{ color: '#2a6b50' }}>
                    View all →
                  </Link>
                </div>
              )}
            </div>

            {/* My Skill Requests */}
            <div className="bg-white rounded-2xl p-6" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
              <div className="flex items-center justify-between mb-5">
                <h3 className={`text-base font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
                  My Skill Requests
                </h3>
                <Link href="/requests/new" className="text-sm font-semibold" style={{ color: '#2a6b50' }}>
                  + Post
                </Link>
              </div>

              {skillRequests.length === 0 ? (
                <p className="text-sm" style={{ color: '#6b7280' }}>No skill requests yet.</p>
              ) : (
                <div>
                  {skillRequests.map((req, i) => (
                    <div
                      key={req.id}
                      className="flex items-center gap-3 py-3"
                      style={{ borderBottom: i < skillRequests.length - 1 ? '1px solid #f5f2ee' : 'none' }}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: '#1a3d2b' }}>{req.title}</p>
                      </div>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full whitespace-nowrap"
                        style={{ background: '#f8f4ee', color: '#6b7280' }}
                      >
                        {req.category}
                      </span>
                    </div>
                  ))}
                  <Link href="/requests" className="text-sm font-semibold mt-4 inline-block" style={{ color: '#2a6b50' }}>
                    View all →
                  </Link>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
