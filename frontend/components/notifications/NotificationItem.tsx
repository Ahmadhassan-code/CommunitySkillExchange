'use client';
import { Notification } from '@/types';
import api from '@/lib/api';

const typeIcons: Record<string, string> = {
  session_proposed: '📅', session_accepted: '✅', session_rejected: '❌',
  session_reminder: '⏰', review_prompt: '⭐', skill_approved: '👍',
  skill_rejected: '👎', new_skill_offer: '📋', new_message: '💬',
};

interface Props { notification: Notification; onRead: () => void }

export default function NotificationItem({ notification, onRead }: Props) {
  async function handleClick() {
    if (!notification.is_read) {
      try {
        await api.put(`/notifications/${notification.id}/read`);
        onRead();
      } catch (e) {
        console.error('Failed to mark notification as read', e);
      }
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className="w-full text-left flex gap-3 p-4 transition-colors"
      style={{ background: notification.is_read ? '#fff' : '#f8f4ee' }}
      onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#f0ece5'; }}
      onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = notification.is_read ? '#fff' : '#f8f4ee'; }}
    >
      <span className="text-xl shrink-0">{typeIcons[notification.type] ?? '🔔'}</span>
      <div className="flex-1 min-w-0">
        <p className="text-sm" style={{ color: '#1c1c1c' }}>{notification.message}</p>
        <p className="text-xs mt-0.5" style={{ color: '#9ca3af' }}>
          {notification.created_at ? new Date(notification.created_at).toLocaleString('en-GB') : ''}
        </p>
      </div>
      {!notification.is_read && (
        <span className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ background: '#2a6b50' }} />
      )}
    </button>
  );
}
