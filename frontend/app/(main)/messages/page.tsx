'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { User } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

interface InboxItem {
  user: User;
  lastMessage: { content: string; timestamp: string; is_read: boolean };
}

export default function MessagesPage() {
  const [inbox,       setInbox]       = useState<InboxItem[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [fetchError,  setFetchError]  = useState('');

  useEffect(() => {
    api.get('/messages/inbox')
      .then(r => setInbox(r.data.data))
      .catch(() => setFetchError('Failed to load messages. Please try again.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <h1 className={`text-2xl font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
        Messages
      </h1>

      {loading ? (
        <p className="text-sm" style={{ color: '#6b7280' }}>Loading…</p>
      ) : fetchError ? (
        <p className="text-sm text-red-500">{fetchError}</p>
      ) : inbox.length === 0 ? (
        <p className="text-sm" style={{ color: '#6b7280' }}>No messages yet.</p>
      ) : (
        <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
          {inbox.map((item, i) => (
            <Link key={item.user.id} href={`/messages/${item.user.id}`} className="block">
              <div
                className="flex items-center gap-3 px-5 py-4 transition-colors hover:bg-[#f8f4ee]"
                style={{ borderBottom: i < inbox.length - 1 ? '1px solid #f0ece5' : 'none' }}
              >
                <Avatar>
                  <AvatarImage src={item.user.image_url} />
                  <AvatarFallback>{item.user.username?.[0]?.toUpperCase()}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm" style={{ color: '#1a3d2b' }}>{item.user.username}</p>
                  <p className="text-xs truncate mt-0.5" style={{ color: '#6b7280' }}>{item.lastMessage.content}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs" style={{ color: '#9ca3af' }}>
                    {item.lastMessage.timestamp ? new Date(item.lastMessage.timestamp).toLocaleDateString('en-GB') : ''}
                  </p>
                  {!item.lastMessage.is_read && (
                    <span className="inline-block w-2 h-2 rounded-full mt-1" style={{ background: '#2a6b50' }} />
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
