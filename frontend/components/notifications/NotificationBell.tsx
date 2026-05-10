'use client';
import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

export default function NotificationBell() {
  const [unread, setUnread] = useState(0);

  const fetchUnread = useCallback(async () => {
    try {
      const { data } = await api.get('/notifications/mine?is_read=false');
      setUnread(data.data.length);
    } catch {

    }
  }, []);

  useEffect(() => {
    fetchUnread();
    const interval = setInterval(fetchUnread, 30000);
    return () => clearInterval(interval);
  }, [fetchUnread]);

  return (
    <Link href="/notifications" className="relative p-2 inline-flex">
      <span className="text-xl">🔔</span>
      {unread > 0 && (
        <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center font-medium">
          {unread > 9 ? '9+' : unread}
        </span>
      )}
    </Link>
  );
}
