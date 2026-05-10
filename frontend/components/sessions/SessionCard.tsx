import Link from 'next/link';
import { Session } from '@/types';

const statusStyle: Record<string, { bg: string; color: string }> = {
  proposed:  { bg: '#fef3d8', color: '#e8a328' },
  confirmed: { bg: '#dbeafe', color: '#1d4ed8' },
  completed: { bg: '#dcfce7', color: '#16a34a' },
  cancelled: { bg: '#fee2e2', color: '#dc2626' },
  reviewed:  { bg: '#f3f4f6', color: '#6b7280' },
};

export default function SessionCard({ session }: { session: Session }) {
  const s = statusStyle[session.session_status] ?? { bg: '#f3f4f6', color: '#6b7280' };
  return (
    <Link href={`/sessions/${session.id}`}>
      <div
        className="bg-white rounded-2xl p-5 hover:shadow-md transition-shadow cursor-pointer"
        style={{ border: '1px solid rgba(26,61,43,.06)' }}
      >
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-sm font-semibold" style={{ color: '#1a3d2b' }}>
            {session.skill_offer?.title || 'Skill Exchange'}
          </h3>
          <span
            className="text-xs px-2 py-0.5 rounded-full font-medium ml-2 flex-shrink-0"
            style={{ background: s.bg, color: s.color }}
          >
            {session.session_status}
          </span>
        </div>
        <p className="text-sm" style={{ color: '#6b7280' }}>
          {session.proposed_date ? new Date(session.proposed_date).toLocaleString('en-GB') : ''}
        </p>
        <p className="text-xs mt-1" style={{ color: '#9ca3af' }}>with {session.provider?.username}</p>
      </div>
    </Link>
  );
}
