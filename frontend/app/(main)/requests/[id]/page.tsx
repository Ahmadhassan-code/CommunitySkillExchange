'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { SkillRequest } from '@/types';
import { getUser } from '@/lib/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

export default function RequestDetailPage() {
  const { id }   = useParams<{ id: string }>();
  const router   = useRouter();
  const [request, setRequest] = useState<SkillRequest | null>(null);
  const [error,   setError]   = useState('');
  const currentUser = getUser();

  useEffect(() => {
    api.get(`/skill-requests?filters[id][$eq]=${id}&populate=user&pagination[limit]=1`)
      .then(r => {
        const items = r.data.data;
        if (!items?.length) { setError('Request not found.'); return; }
        setRequest(items[0]);
      })
      .catch(() => setError('Request not found.'));
  }, [id]);

  if (error)    return <div className="text-center py-10 text-red-500">{error}</div>;
  if (!request) return <div className="text-center py-10" style={{ color: '#6b7280' }}>Loading…</div>;

  const isOwner   = currentUser?.id === request.user?.id;
  const canMessage = currentUser && !isOwner;

  return (
    <div className="max-w-xl mx-auto bg-white rounded-2xl p-8 space-y-5"
      style={{ border: '1px solid rgba(26,61,43,.06)' }}>
      <div className="flex justify-between items-start gap-3">
        <h1 className={`text-xl font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          {request.title}
        </h1>
        <span className="text-xs px-3 py-1 rounded-full font-medium flex-shrink-0"
          style={{ background: '#f8f4ee', color: '#2a6b50', border: '1px solid #e0dbd2' }}>
          {request.category}
        </span>
      </div>

      <p className="text-sm whitespace-pre-wrap" style={{ color: '#6b7280', lineHeight: '1.7' }}>
        {request.description}
      </p>

      <div className="flex items-center gap-3 pt-4 border-t" style={{ borderColor: '#f0ece5' }}>
        <Avatar className="h-8 w-8">
          <AvatarImage src={request.user?.image_url} />
          <AvatarFallback>{request.user?.username?.[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        <div>
          <Link href={`/profile/${request.user?.id}`}
            className="text-sm font-semibold hover:underline" style={{ color: '#2a6b50' }}>
            {request.user?.username}
          </Link>
          <p className="text-xs" style={{ color: '#9ca3af' }}>
            Posted {request.created_at ? new Date(request.created_at).toLocaleDateString('en-GB') : ''}
          </p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {canMessage && (
          <Link href={`/messages/${request.user?.id}`}
            style={{ padding: '.6rem 1.4rem', background: '#1a3d2b', color: '#fff', borderRadius: '10px',
              fontSize: '.875rem', fontWeight: '600', textDecoration: 'none' }}>
            Message {request.user?.username}
          </Link>
        )}
        {isOwner && (
          <Link href={`/requests/${id}/edit`}
            style={{ padding: '.6rem 1.4rem', background: '#fff', color: '#1a3d2b',
              border: '1.5px solid #e0dbd2', borderRadius: '10px',
              fontSize: '.875rem', fontWeight: '600', textDecoration: 'none' }}>
            Edit Request
          </Link>
        )}
        <button onClick={() => router.back()}
          style={{ padding: '.6rem 1.4rem', background: 'transparent', color: '#6b7280',
            border: '1.5px solid #e0dbd2', borderRadius: '10px',
            fontSize: '.875rem', fontWeight: '500', cursor: 'pointer', fontFamily: 'inherit' }}>
          Back
        </button>
      </div>
    </div>
  );
}
