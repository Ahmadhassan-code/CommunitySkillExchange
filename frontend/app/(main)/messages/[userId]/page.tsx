'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams } from 'next/navigation';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { Message, User } from '@/types';
import { getUser } from '@/lib/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

export default function ConversationPage() {
  const { userId }  = useParams<{ userId: string }>();
  const [messages,  setMessages]  = useState<Message[]>([]);
  const [otherUser, setOtherUser] = useState<User | null>(null);
  const [content,   setContent]   = useState('');
  const [sending,   setSending]   = useState(false);
  const [error,     setError]     = useState('');
  const bottomRef   = useRef<HTMLDivElement>(null);
  const [currentUser] = useState(() => getUser());

  const loadMessages = useCallback(async () => {
    try {
      const { data } = await api.get(`/messages/conversation/${userId}`);
      setMessages(data.data);
    } catch (err) { console.error('Failed to load messages', err); }
  }, [userId]);

  useEffect(() => {
    api.get(`/users/${userId}`).then(r => setOtherUser(r.data)).catch(console.error);
    loadMessages();
  }, [userId, loadMessages]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim()) return;
    setSending(true); setError('');
    try {
      await api.post('/messages', { data: { content, receiver: Number(userId) } });
      setContent('');
      await loadMessages();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to send message');
    } finally { setSending(false); }
  }

  return (
    <div className="max-w-xl mx-auto flex flex-col" style={{ height: 'calc(100vh - 4rem)' }}>

      {/* Header */}
      <div className="flex items-center gap-3 pb-4 mb-4 border-b" style={{ borderColor: '#e0dbd2' }}>
        <Avatar>
          <AvatarImage src={otherUser?.image_url} />
          <AvatarFallback>{otherUser?.username?.[0]?.toUpperCase()}</AvatarFallback>
        </Avatar>
        <span className="font-semibold" style={{ color: '#1a3d2b' }}>{otherUser?.username}</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {messages.map(m => {
          const isMine = m.sender?.id === currentUser?.id;
          return (
            <div key={m.id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
              <div
                className="max-w-xs px-4 py-2 rounded-2xl text-sm"
                style={isMine
                  ? { background: '#1a3d2b', color: '#fff' }
                  : { background: '#fff', color: '#1c1c1c', border: '1px solid rgba(26,61,43,.08)' }
                }
              >
                {m.content}
              </div>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {error && <p className="text-sm text-red-500 pt-1">{error}</p>}

      {/* Input */}
      <form onSubmit={handleSend} className="flex gap-2 mt-3 pt-3 border-t" style={{ borderColor: '#e0dbd2' }}>
        <input
          value={content} onChange={e => setContent(e.target.value)}
          placeholder="Type a message…"
          className="flex-1"
          style={{
            padding: '0.65rem 1rem', background: '#fff',
            border: '1.5px solid #e0dbd2', borderRadius: '12px',
            fontSize: '0.875rem', color: '#1c1c1c', outline: 'none', fontFamily: 'inherit',
          }}
          onFocus={e => { e.currentTarget.style.borderColor = '#2a6b50'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(42,107,80,.12)'; }}
          onBlur={e => { e.currentTarget.style.borderColor = '#e0dbd2'; e.currentTarget.style.boxShadow = 'none'; }}
        />
        <button
          type="submit" disabled={sending || !content.trim()}
          style={{
            padding: '0.65rem 1.25rem', background: '#1a3d2b', color: '#fff',
            border: 'none', borderRadius: '12px', fontSize: '0.875rem', fontWeight: '600',
            cursor: sending || !content.trim() ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
            opacity: sending || !content.trim() ? 0.6 : 1,
          }}
        >Send</button>
      </form>
    </div>
  );
}
