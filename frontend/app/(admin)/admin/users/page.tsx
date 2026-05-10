'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';
import { Button } from '@/components/ui/button';

interface AdminUser {
  id: number;
  username: string;
  email: string;
  reputation_score: number;
  is_suspended: boolean;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingId, setPendingId] = useState<number | null>(null);

  const currentUser = getUser();

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get<{ data: AdminUser[] }>('/admin-users');
      setUsers(res.data.data);
    } catch {
      setError('Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleToggleSuspend = async (user: AdminUser) => {
    const action = user.is_suspended ? 'unsuspend' : 'suspend';
    setPendingId(user.id);
    try {
      await api.put(`/admin-users/${user.id}/${action}`);
      await fetchUsers();
    } catch {
      setError(`Failed to ${action} user.`);
    } finally {
      setPendingId(null);
    }
  };

  const visibleUsers = users.filter((u) => u.id !== currentUser?.id);

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-semibold">Users</h1>
        <p className="mt-4 text-slate-500 text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Users</h1>

      {error && <p className="mt-2 text-red-500 text-sm">{error}</p>}

      {visibleUsers.length === 0 && !error ? (
        <p className="mt-4 text-slate-500 text-sm">No users found.</p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-slate-500">
                <th className="pb-2 pr-4 font-medium">Username</th>
                <th className="pb-2 pr-4 font-medium">Email</th>
                <th className="pb-2 pr-4 font-medium">Reputation</th>
                <th className="pb-2 pr-4 font-medium">Status</th>
                <th className="pb-2 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {visibleUsers.map((user) => (
                <tr key={user.id} className="border-b last:border-b-0">
                  <td className="py-3 pr-4 font-medium text-slate-900">{user.username}</td>
                  <td className="py-3 pr-4 text-slate-600">{user.email}</td>
                  <td className="py-3 pr-4 text-slate-600">{user.reputation_score ?? 0}</td>
                  <td className="py-3 pr-4">
                    {user.is_suspended ? (
                      <span className="bg-red-100 text-red-800 text-xs px-2 py-0.5 rounded-full">
                        Suspended
                      </span>
                    ) : (
                      <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full">
                        Active
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    {user.is_suspended ? (
                      <Button
                        size="sm"
                        variant="default"
                        disabled={pendingId === user.id}
                        onClick={() => handleToggleSuspend(user)}
                      >
                        {pendingId === user.id ? '...' : 'Unsuspend'}
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={pendingId === user.id}
                        onClick={() => handleToggleSuspend(user)}
                      >
                        {pendingId === user.id ? '...' : 'Suspend'}
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
