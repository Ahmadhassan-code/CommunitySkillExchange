'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { SkillOffer, SkillRequest } from '@/types';
import { getUser } from '@/lib/auth';
import SkillCard from '@/components/skills/SkillCard';
import FilterPanel from '@/components/skills/FilterPanel';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

export default function SkillsPage() {
  const [offers,  setOffers]  = useState<SkillOffer[]>([]);
  const [matches, setMatches] = useState<SkillOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const currentUser = getUser();

  async function fetchOffers(params: { search: string; category: string; location: string }) {
    setLoading(true);
    const q = new URLSearchParams({ 'filters[status][$eq]': 'approved', populate: 'user' });
    if (params.search)   q.set('filters[title][$containsi]', params.search);
    if (params.category) q.set('filters[category][$eq]', params.category);
    if (params.location) q.set('filters[location][$containsi]', params.location);
    try {
      const { data } = await api.get(`/skill-offers?${q}`);
      setOffers(data.data);
    } catch (e) {
      console.error('Failed to fetch offers', e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchOffers({ search: '', category: '', location: '' });
    if (currentUser) {
      api.get(`/skill-requests?filters[user][id][$eq]=${currentUser.id}&populate=*`)
        .then(r => {
          const cats = [...new Set(r.data.data.map((req: SkillRequest) => req.category))] as string[];
          if (cats.length === 0) return;
          const catFilter = cats.map((c, i) => `filters[category][$in][${i}]=${encodeURIComponent(c)}`).join('&');
          return api.get(`/skill-offers?${catFilter}&filters[status][$eq]=approved&populate=user&sort=user.reputation_score:desc&pagination[limit]=6`);
        })
        .then(r => r && setMatches(r.data.data))
        .catch(err => console.error('Failed to load matches', err));
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className={`text-2xl font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          Browse Skills
        </h1>
        <Link
          href="/skills/offer/new"
          className="px-4 py-2 rounded-xl text-sm font-semibold"
          style={{ background: '#1a3d2b', color: '#fff' }}
        >
          + Offer a Skill
        </Link>
      </div>

      <FilterPanel onFilter={fetchOffers} />

      {matches.length > 0 && (
        <section>
          <h2 className={`text-base font-extrabold mb-3 ${fraunces.className}`} style={{ color: '#2a6b50' }}>
            Matched for you ✨
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map(o => <SkillCard key={o.id} offer={o} />)}
          </div>
        </section>
      )}

      {loading ? (
        <p className="text-sm" style={{ color: '#6b7280' }}>Loading…</p>
      ) : offers.length === 0 ? (
        <p className="text-sm" style={{ color: '#6b7280' }}>No skills found.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {offers.map(o => <SkillCard key={o.id} offer={o} />)}
        </div>
      )}
    </div>
  );
}
