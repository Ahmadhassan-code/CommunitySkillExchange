'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

interface AdminStatsData {
  users:         { total: number };
  skillOffers:   { total: number; pending: number; approved: number; rejected: number };
  skillRequests: { total: number };
  sessions:      { total: number; proposed: number; confirmed: number; completed: number; cancelled: number };
  reviews:       { total: number };
  categories:    { total: number };
}

const statCards = (s: AdminStatsData) => [
  {
    icon: '👥',
    iconBg: '#e8f5ee',
    num: s.users.total,
    label: 'Total Users',
    sub: null,
    href: '/admin/users',
  },
  {
    icon: '✨',
    iconBg: '#fef3d8',
    num: s.skillOffers.total,
    label: 'Skill Offers',
    sub: s.skillOffers.pending > 0
      ? { text: `${s.skillOffers.pending} pending approval`, warn: true }
      : { text: 'All reviewed', warn: false },
    href: '/admin/skills',
  },
  {
    icon: '📋',
    iconBg: '#dbeafe',
    num: s.skillRequests.total,
    label: 'Skill Requests',
    sub: null,
    href: null,
  },
  {
    icon: '📅',
    iconBg: '#f0e8ff',
    num: s.sessions.total,
    label: 'Sessions',
    sub: { text: `${s.sessions.completed} completed`, warn: false },
    href: null,
  },
  {
    icon: '⭐',
    iconBg: '#fef3d8',
    num: s.reviews.total,
    label: 'Reviews',
    sub: null,
    href: null,
  },
  {
    icon: '🏷️',
    iconBg: '#e8f5ee',
    num: s.categories.total,
    label: 'Categories',
    sub: null,
    href: '/admin/categories',
  },
];

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStatsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get<{ data: AdminStatsData }>('/admin-stats')
      .then(res => setStats(res.data.data))
      .catch(() => setError('Failed to load stats.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div>
      <h2 className={`text-2xl font-extrabold mb-6 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
        Dashboard
      </h2>
      <p className="text-sm text-slate-400">Loading stats...</p>
    </div>
  );

  if (error) return (
    <div>
      <h2 className={`text-2xl font-extrabold mb-6 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
        Dashboard
      </h2>
      <p className="text-sm text-red-500">{error}</p>
    </div>
  );

  if (!stats) return null;

  const cards = statCards(stats);

  return (
    <div>
      <h2 className={`text-2xl font-extrabold mb-6 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
        Dashboard
      </h2>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {cards.map((card) => {
          const inner = (
            <div
              key={card.label}
              className="bg-white rounded-2xl p-5 flex items-center gap-4 border transition-shadow hover:shadow-md"
              style={{ borderColor: 'rgba(26,61,43,0.06)' }}
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
                style={{ background: card.iconBg }}
              >
                {card.icon}
              </div>
              <div>
                <p
                  className={`text-3xl font-extrabold leading-none ${fraunces.className}`}
                  style={{ color: '#1a3d2b' }}
                >
                  {card.num.toLocaleString()}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">{card.label}</p>
                {card.sub && (
                  <p
                    className="text-xs font-semibold mt-0.5"
                    style={{ color: card.sub.warn ? '#e8a328' : '#16a34a' }}
                  >
                    {card.sub.text}
                  </p>
                )}
              </div>
            </div>
          );

          return card.href ? (
            <Link key={card.label} href={card.href} className="block">
              {inner}
            </Link>
          ) : (
            <div key={card.label}>{inner}</div>
          );
        })}
      </div>

      {/* Quick links */}
      <div className="bg-white rounded-2xl border p-6" style={{ borderColor: 'rgba(26,61,43,0.06)' }}>
        <h3
          className={`text-base font-extrabold mb-4 ${fraunces.className}`}
          style={{ color: '#1a3d2b' }}
        >
          Quick Actions
        </h3>
        <div className="flex flex-wrap gap-3">
          {[
            { href: '/admin/skills',     label: '✨  Review Pending Skills',  primary: true },
            { href: '/admin/reports',    label: '🚩  Check Reported Posts',   primary: false },
            { href: '/admin/users',      label: '👥  Manage Users',           primary: false },
            { href: '/admin/categories', label: '🏷️  Manage Categories',      primary: false },
            { href: '/admin/content',    label: '📝  Edit Site Content',      primary: false },
          ].map(({ href, label, primary }) => (
            <Link
              key={href}
              href={href}
              className="px-4 py-2 rounded-xl text-sm font-semibold transition-all"
              style={
                primary
                  ? { background: '#1a3d2b', color: '#fff' }
                  : { background: '#f8f4ee', color: '#1a3d2b', border: '1.5px solid #e0dbd2' }
              }
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
