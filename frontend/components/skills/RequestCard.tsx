import Link from 'next/link';
import { SkillRequest } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

export default function RequestCard({ request }: { request: SkillRequest }) {
  return (
    <Link href={`/requests/${request.id}`} className="block h-full">
      <div
        className="h-full bg-white rounded-2xl p-5 flex flex-col hover:shadow-md transition-shadow cursor-pointer"
        style={{ border: '1px solid rgba(26,61,43,.06)' }}
      >
        <div className="flex justify-between items-start gap-2 mb-2">
          <h3 className="text-sm font-semibold leading-snug" style={{ color: '#1a3d2b' }}>
            {request.title}
          </h3>
          <span
            className="text-xs px-2 py-0.5 rounded-full whitespace-nowrap flex-shrink-0"
            style={{ background: '#f8f4ee', color: '#2a6b50', border: '1px solid #e0dbd2' }}
          >
            {request.category}
          </span>
        </div>

        <p className="text-sm line-clamp-2 mb-3 flex-1" style={{ color: '#6b7280' }}>
          {request.description}
        </p>

        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarImage src={request.user?.image_url} />
            <AvatarFallback>{request.user?.username?.[0]?.toUpperCase()}</AvatarFallback>
          </Avatar>
          <span className="text-xs font-medium" style={{ color: '#2a6b50' }}>
            {request.user?.username}
          </span>
          <span className="text-xs ml-auto" style={{ color: '#9ca3af' }}>
            {request.created_at ? new Date(request.created_at).toLocaleDateString('en-GB') : ''}
          </span>
        </div>
      </div>
    </Link>
  );
}
