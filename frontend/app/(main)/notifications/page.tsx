'use client';
import { useCallback, useEffect, useState } from 'react';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { Notification } from '@/types';
import NotificationItem from '@/components/notifications/NotificationItem';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState('');

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications/mine');
      setNotifications(data.data);
    } catch { setError('Failed to load notifications.'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function markAll() {
    try { await api.put('/notifications/read-all'); await load(); }
    catch (e) { console.error('Failed to mark all as read', e); }
  }

  const hasUnread = notifications.some(n => !n.is_read);

  return (
    <div className="max-w-xl mx-auto space-y-5">
      <div className="flex justify-between items-center">
        <h1 className={`text-2xl font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          Notifications
        </h1>
        {!loading && !error && hasUnread && (
          <button
            onClick={markAll}
            className="text-sm font-semibold"
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2a6b50', fontFamily: 'inherit' }}
          >
            Mark all read
          </button>
        )}
      </div>

      {loading ? (
        <p className="text-sm" style={{ color: '#6b7280' }}>Loading…</p>
      ) : error ? (
        <p className="text-sm text-red-500">{error}</p>
      ) : notifications.length === 0 ? (
        <p className="text-sm" style={{ color: '#6b7280' }}>No notifications.</p>
      ) : (
        <div className="bg-white rounded-2xl overflow-hidden"
          style={{ border: '1px solid rgba(26,61,43,.06)' }}>
          {notifications.map((n, i) => (
            <div key={n.id} style={{ borderBottom: i < notifications.length - 1 ? '1px solid #f0ece5' : 'none' }}>
              <NotificationItem notification={n} onRead={load} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
