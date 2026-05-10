'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { User, Review, SkillOffer } from '@/types';
import { getUser } from '@/lib/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import ReviewCard from '@/components/reviews/ReviewCard';
import StarRating from '@/components/reviews/StarRating';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const [user,        setUser]        = useState<User | null>(null);
  const [reviews,     setReviews]     = useState<Review[]>([]);
  const [skillOffers, setSkillOffers] = useState<SkillOffer[]>([]);
  const currentUser = getUser();

  useEffect(() => {
    api.get(`/users/${id}`).then(r => setUser(r.data));
    api.get(`/reviews?filters[reviewed_user][id][$eq]=${id}&populate[reviewer]=true`)
      .then(r => setReviews(r.data.data || []));
    api.get(`/skill-offers?filters[user][id][$eq]=${id}&filters[status][$eq]=approved&sort=createdAt:desc`)
      .then(r => setSkillOffers(r.data.data || []));
  }, [id]);

  if (!user) return <div className="text-center py-10" style={{ color: '#6b7280' }}>Loading…</div>;

  const isOwnProfile = currentUser?.id === Number(id);

  return (
    <div className="max-w-3xl mx-auto space-y-6">

      {/* Profile card */}
      <div className="bg-white rounded-2xl p-8 flex gap-6 items-start"
        style={{ border: '1px solid rgba(26,61,43,.06)' }}>
        <Avatar className="h-20 w-20 flex-shrink-0">
          <AvatarImage src={user.image_url} />
          <AvatarFallback className="text-2xl">{user.username[0].toUpperCase()}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap mb-1">
            <h1 className={`text-xl font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
              {user.username}
            </h1>
            {user.is_suspended && (
              <span className="text-xs px-2 py-0.5 rounded-full font-semibold"
                style={{ background: '#fee2e2', color: '#dc2626' }}>Suspended</span>
            )}
            {isOwnProfile ? (
              <Link href="/profile/edit"
                style={{ padding: '.4rem 1rem', background: '#fff', color: '#1a3d2b',
                  border: '1.5px solid #e0dbd2', borderRadius: '8px',
                  fontSize: '.8rem', fontWeight: '600', textDecoration: 'none' }}>
                Edit Profile
              </Link>
            ) : (
              <Link href={`/messages/${user.id}`}
                style={{ padding: '.4rem 1rem', background: '#1a3d2b', color: '#fff',
                  border: 'none', borderRadius: '8px',
                  fontSize: '.8rem', fontWeight: '600', textDecoration: 'none' }}>
                Message
              </Link>
            )}
          </div>
          <div className="flex items-center gap-2 mb-2">
            <StarRating value={Math.round(user.reputation_score || 0)} readonly />
            <span className="text-sm" style={{ color: '#6b7280' }}>
              {(user.reputation_score || 0).toFixed(1)} reputation
            </span>
          </div>
          {user.bio && <p className="text-sm" style={{ color: '#6b7280', lineHeight: '1.6' }}>{user.bio}</p>}
          {(user as any).location && (
            <p className="text-sm mt-1" style={{ color: '#9ca3af' }}>📍 {(user as any).location}</p>
          )}
        </div>
      </div>

      {/* Offered skills */}
      {skillOffers.length > 0 && (
        <section>
          <h2 className={`text-base font-extrabold mb-4 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
            Offered Skills ({skillOffers.length})
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {skillOffers.map(offer => (
              <Link key={offer.id} href={`/skills/offer/${offer.id}`} className="block">
                <div className="bg-white rounded-2xl p-5 hover:shadow-md transition-shadow"
                  style={{ border: '1px solid rgba(26,61,43,.06)' }}>
                  <p className="font-semibold text-sm mb-0.5" style={{ color: '#1a3d2b' }}>{offer.title}</p>
                  <span className="text-xs" style={{ color: '#6b7280' }}>{offer.category}</span>
                  {offer.location && (
                    <p className="text-xs mt-1" style={{ color: '#9ca3af' }}>📍 {offer.location}</p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Reviews */}
      {reviews.length > 0 && (
        <section>
          <h2 className={`text-base font-extrabold mb-4 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
            Reviews ({reviews.length})
          </h2>
          <div className="space-y-3">
            {reviews.map(r => <ReviewCard key={r.id} review={r} />)}
          </div>
        </section>
      )}
    </div>
  );
}
