'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface SkillOfferItem {
  id: number;
  title: string;
  description: string;
  category: string;
  status: 'pending' | 'approved' | 'rejected';
  user: { id: number; username: string };
}

export default function AdminSkillsPage() {
  const [pending, setPending] = useState<SkillOfferItem[]>([]);
  const [history, setHistory] = useState<SkillOfferItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingId, setPendingId] = useState<number | null>(null);

  const fetchOffers = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const [pendingRes, historyRes] = await Promise.all([
        api.get<{ data: SkillOfferItem[] }>(
          '/skill-offers?filters[status][$eq]=pending&populate[user]=true'
        ),
        api.get<{ data: SkillOfferItem[] }>(
          '/skill-offers?filters[status][$in][0]=approved&filters[status][$in][1]=rejected&populate[user]=true&sort=updatedAt:desc&pagination[limit]=50'
        ),
      ]);
      setPending(pendingRes.data.data);
      setHistory(historyRes.data.data);
    } catch {
      setError('Failed to load skill offers.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOffers();
  }, [fetchOffers]);

  const handleApprove = async (id: number) => {
    setPendingId(id);
    setError('');
    try {
      await api.put(`/skill-offers/${id}/approve`);
      await fetchOffers(true);
    } catch {
      setError('Failed to approve skill offer.');
    } finally {
      setPendingId(null);
    }
  };

  const handleReject = async (id: number) => {
    setPendingId(id);
    setError('');
    try {
      await api.put(`/skill-offers/${id}/reject`);
      await fetchOffers(true);
    } catch {
      setError('Failed to reject skill offer.');
    } finally {
      setPendingId(null);
    }
  };

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-semibold">Skill Moderation</h1>
        <p className="mt-4 text-slate-500 text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Skill Moderation</h1>

      {error && <p className="mt-2 text-red-500 text-sm">{error}</p>}

      <Tabs defaultValue="pending" className="mt-4">
        <TabsList>
          <TabsTrigger value="pending">Pending ({pending.length})</TabsTrigger>
          <TabsTrigger value="history">History ({history.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="mt-4">
          <div className="space-y-4">
            {pending.length === 0 ? (
              <p className="text-slate-500 text-sm">No pending skill offers.</p>
            ) : (
              pending.map((offer) => (
                <Card key={offer.id}>
                  <CardHeader>
                    <CardTitle>{offer.title}</CardTitle>
                    <p className="text-sm text-slate-500">
                      {offer.category} · by {offer.user?.username}
                    </p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-slate-600 line-clamp-2">{offer.description}</p>
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        disabled={pendingId === offer.id}
                        onClick={() => handleApprove(offer.id)}
                      >
                        {pendingId === offer.id ? '...' : 'Approve'}
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        disabled={pendingId === offer.id}
                        onClick={() => handleReject(offer.id)}
                      >
                        {pendingId === offer.id ? '...' : 'Reject'}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-4">
          <div className="space-y-3">
            {history.length === 0 ? (
              <p className="text-slate-500 text-sm">No history yet.</p>
            ) : (
              history.map((offer) => (
                <div
                  key={offer.id}
                  className="border rounded-lg p-4 bg-white flex justify-between items-start"
                >
                  <div>
                    <p className="font-medium text-sm">{offer.title}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {offer.category} · by {offer.user?.username}
                    </p>
                  </div>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium shrink-0 ml-3 ${
                      offer.status === 'approved'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800'
                    }`}
                  >
                    {offer.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
