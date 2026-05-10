import Link from 'next/link';
import { SkillOffer } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import StarRating from '@/components/reviews/StarRating';

export default function SkillCard({ offer }: { offer: SkillOffer }) {
  return (
    <Link href={`/skills/offer/${offer.id}`} className="block h-full">
      <div
        className="h-full bg-white rounded-2xl p-5 flex flex-col hover:shadow-md transition-shadow cursor-pointer"
        style={{ border: '1px solid rgba(26,61,43,.06)' }}
      >
        <div className="flex justify-between items-start gap-2 mb-2">
          <h3 className="text-sm font-semibold leading-snug" style={{ color: '#1a3d2b' }}>
            {offer.title}
          </h3>
          <span
            className="text-xs px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0"
            style={{ background: '#f8f4ee', color: '#2a6b50', border: '1px solid #e0dbd2' }}
          >
            {offer.category}
          </span>
        </div>

        <p className="text-sm line-clamp-2 mb-3 flex-1" style={{ color: '#6b7280' }}>
          {offer.description}
        </p>

        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarImage src={offer.user?.image_url} />
            <AvatarFallback>{offer.user?.username?.[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <span className="text-xs" style={{ color: '#6b7280' }}>{offer.user?.username}</span>
          <div className="ml-auto">
            <StarRating value={Math.round(offer.user?.reputation_score || 0)} readonly />
          </div>
        </div>

        {offer.location && (
          <p className="text-xs mt-1.5" style={{ color: '#9ca3af' }}>📍 {offer.location}</p>
        )}
      </div>
    </Link>
  );
}
