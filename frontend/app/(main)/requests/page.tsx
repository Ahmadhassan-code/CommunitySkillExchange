'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { SkillRequest } from '@/types';
import RequestCard from '@/components/skills/RequestCard';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

const fieldStyle: React.CSSProperties = {
  padding: '0.65rem 1rem', background: '#fff', border: '1.5px solid #e0dbd2',
  borderRadius: '12px', fontSize: '0.875rem', color: '#1c1c1c',
  outline: 'none', fontFamily: 'inherit',
};

export default function RequestsPage() {
  const [requests,   setRequests]   = useState<SkillRequest[]>([]);
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');
  const [category,   setCategory]   = useState('');

  useEffect(() => { api.get('/categories').then(r => setCategories(r.data.data)).catch(() => {}); }, []);

  async function fetchRequests(s = search, c = category) {
    setLoading(true);
    const q = new URLSearchParams({ populate: 'user', sort: 'createdAt:desc' });
    if (s) q.set('filters[title][$containsi]', s);
    if (c) q.set('filters[category][$eq]', c);
    try {
      const { data } = await api.get(`/skill-requests?${q}`);
      setRequests(data.data);
    } catch (err) { console.error('Failed to load requests', err); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchRequests('', ''); }, []);

  function handleReset() { setSearch(''); setCategory(''); fetchRequests('', ''); }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className={`text-2xl font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          Skill Requests
        </h1>
        <Link href="/requests/new" className="px-4 py-2 rounded-xl text-sm font-semibold"
          style={{ background: '#1a3d2b', color: '#fff' }}>
          + Request a Skill
        </Link>
      </div>

      <div className="flex flex-wrap gap-3 items-end p-4 rounded-2xl"
        style={{ background: '#fff', border: '1px solid rgba(26,61,43,.06)' }}>
        <div className="flex-1 min-w-40">
          <input style={{ ...fieldStyle, width: '100%' }} placeholder="Search requests…"
            value={search} onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchRequests()} />
        </div>
        <div className="w-44">
          <select style={{ ...fieldStyle, width: '100%' }} value={category} onChange={e => setCategory(e.target.value)}>
            <option value="">Category</option>
            {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
        </div>
        <button onClick={() => fetchRequests()}
          style={{ padding: '0.65rem 1.25rem', background: '#1a3d2b', color: '#fff', border: 'none',
            borderRadius: '12px', fontSize: '.875rem', fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit' }}>
          Search
        </button>
        <button onClick={handleReset}
          style={{ padding: '0.65rem 1.25rem', background: 'transparent', color: '#6b7280',
            border: '1.5px solid #e0dbd2', borderRadius: '12px', fontSize: '.875rem',
            fontWeight: '500', cursor: 'pointer', fontFamily: 'inherit' }}>
          Clear
        </button>
      </div>

      {loading ? (
        <p className="text-sm" style={{ color: '#6b7280' }}>Loading…</p>
      ) : requests.length === 0 ? (
        <p className="text-sm" style={{ color: '#6b7280' }}>No requests found.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {requests.map(r => <RequestCard key={r.id} request={r} />)}
        </div>
      )}
    </div>
  );
}
