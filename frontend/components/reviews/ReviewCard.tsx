import { Review } from '@/types';
import StarRating from './StarRating';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function ReviewCard({ review }: { review: Review }) {
  return (
    <div className="bg-white rounded-2xl p-5" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
      <div className="flex items-center gap-3 mb-3">
        <Avatar className="h-8 w-8">
          <AvatarImage src={review.reviewer.image_url} />
          <AvatarFallback>{review.reviewer.username[0].toUpperCase()}</AvatarFallback>
        </Avatar>
        <div>
          <p className="text-sm font-semibold" style={{ color: '#1a3d2b' }}>{review.reviewer.username}</p>
          <p className="text-xs" style={{ color: '#9ca3af' }}>
            {new Date(review.created_at).toLocaleDateString('en-GB')}
          </p>
        </div>
        <div className="ml-auto">
          <StarRating value={review.rating} readonly />
        </div>
      </div>
      {review.comment && (
        <p className="text-sm" style={{ color: '#6b7280' }}>{review.comment}</p>
      )}
    </div>
  );
}
