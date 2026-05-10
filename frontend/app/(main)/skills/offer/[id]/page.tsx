'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { SkillOffer } from '@/types';
import { getUser } from '@/lib/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import StarRating from '@/components/reviews/StarRating';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

const btnPrimary: React.CSSProperties = {
  padding: '.6rem 1.4rem', background: '#1a3d2b', color: '#fff',
  border: 'none', borderRadius: '10px', fontSize: '.875rem',
  fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit',
};
const btnOutline: React.CSSProperties = {
  padding: '.6rem 1.4rem', background: '#fff', color: '#1a3d2b',
  border: '1.5px solid #e0dbd2', borderRadius: '10px', fontSize: '.875rem',
  fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit',
};

export default function SkillOfferDetailPage() {
  const { id }   = useParams<{ id: string }>();
  const router   = useRouter();
  const [offer,       setOffer]       = useState<SkillOffer | null>(null);
  const [error,       setError]       = useState<string | null>(null);
  const [reporting,   setReporting]   = useState(false);
  const [reportDone,  setReportDone]  = useState(false);
  const currentUser = getUser();

  useEffect(() => {
    api.get(`/skill-offers?filters[id][$eq]=${id}&populate=user&pagination[limit]=1`)
      .then(r => {
        const items = r.data.data;
        if (!items?.length) { setError('Skill offer not found.'); return; }
        setOffer(items[0]);
      })
      .catch(() => setError('Skill offer not found.'));
  }, [id]);

  async function handleReport() {
    if (!confirm('Report this skill offer as inappropriate?')) return;
    setReporting(true);
    try {
      await api.put(`/skill-offers/${id}/report`);
      setReportDone(true);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to report offer');
    } finally { setReporting(false); }
  }

  if (error)  return <div className="text-center py-10 text-red-500">{error}</div>;
  if (!offer) return <div className="text-center py-10" style={{ color: '#6b7280' }}>Loading…</div>;

  const isOwner = currentUser?.id === offer.user?.id;

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="bg-white rounded-2xl p-8" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
        <div className="flex justify-between items-start mb-4">
          <h1 className={`text-2xl font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
            {offer.title}
          </h1>
          <span
            className="text-xs px-3 py-1 rounded-full font-medium ml-3 flex-shrink-0"
            style={{ background: '#f8f4ee', color: '#2a6b50', border: '1px solid #e0dbd2' }}
          >
            {offer.category}
          </span>
        </div>

        <p className="mb-4" style={{ color: '#6b7280', lineHeight: '1.7' }}>{offer.description}</p>
        {offer.location && <p className="text-sm mb-4" style={{ color: '#9ca3af' }}>📍 {offer.location}</p>}

        <div className="flex items-center gap-3 pt-5 border-t" style={{ borderColor: '#f0ece5' }}>
          <Avatar>
            <AvatarImage src={offer.user?.image_url} />
            <AvatarFallback>{offer.user?.username?.[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <div>
            <Link href={`/profile/${offer.user?.id}`} className="font-semibold text-sm hover:underline" style={{ color: '#1a3d2b' }}>
              {offer.user?.username}
            </Link>
            <div className="flex items-center gap-1 mt-0.5">
              <StarRating value={Math.round(offer.user?.reputation_score || 0)} readonly />
              <span className="text-xs" style={{ color: '#6b7280' }}>{offer.user?.reputation_score?.toFixed(1)}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 mt-6 flex-wrap">
          {isOwner ? (
            <Link href={`/skills/offer/${id}/edit`} style={btnOutline}>Edit</Link>
          ) : (
            <button style={btnPrimary}
              onClick={() => router.push(`/sessions/new?offerId=${id}&providerId=${offer.user?.id}`)}>
              Book Session
            </button>
          )}
          {!isOwner && (
            <Link href={`/messages/${offer.user?.id}`} style={btnOutline}>Message</Link>
          )}
          {!isOwner && !offer.is_reported && !reportDone && (
            <button
              onClick={handleReport} disabled={reporting}
              className="ml-auto text-xs"
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', fontFamily: 'inherit' }}
            >
              {reporting ? 'Reporting…' : 'Report'}
            </button>
          )}
          {(offer.is_reported || reportDone) && !isOwner && (
            <span className="text-xs ml-auto self-center" style={{ color: '#9ca3af' }}>Reported</span>
          )}
        </div>
      </div>
    </div>
  );
}
