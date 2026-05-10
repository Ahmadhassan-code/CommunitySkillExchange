'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface ReportedOffer {
  id: number;
  title: string;
  description: string;
  category: string;
  user: { id: number; username: string };
}

export default function AdminReportsPage() {
  const [offers, setOffers] = useState<ReportedOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pendingId, setPendingId] = useState<number | null>(null);

  const fetchReported = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await api.get<{ data: ReportedOffer[] }>(
        '/skill-offers?filters[is_reported][$eq]=true&populate[user]=true'
      );
      setOffers(res.data.data);
    } catch {
      setError('Failed to load reported skill offers.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => { fetchReported(); }, [fetchReported]);

  const handleRemove = async (id: number) => {
    if (!confirm('Permanently delete this skill offer?')) return;
    setPendingId(id);
    try {
      await api.delete(`/skill-offers/${id}`);
      await fetchReported(true);
    } catch {
      setError('Failed to remove skill offer.');
    } finally {
      setPendingId(null);
    }
  };

  const handleDismiss = async (id: number) => {
    setPendingId(id);
    try {
      await api.put(`/skill-offers/${id}`, { data: { is_reported: false } });
      await fetchReported(true);
    } catch {
      setError('Failed to dismiss report.');
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Reported Skills</h1>
      <p className="text-sm text-slate-500 mt-1">Skill offers flagged by community members.</p>

      {error && <p className="mt-2 text-red-500 text-sm">{error}</p>}

      {loading ? (
        <p className="mt-4 text-slate-500 text-sm">Loading...</p>
      ) : (
        <div className="space-y-4 mt-4">
          {offers.length === 0 ? (
            <p className="text-slate-500 text-sm">No reported skill offers.</p>
          ) : (
            offers.map((offer) => (
              <Card key={offer.id}>
                <CardHeader>
                  <CardTitle>{offer.title}</CardTitle>
                  <p className="text-sm text-slate-500">
                    {offer.category} · by {offer.user?.username}
                  </p>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-slate-600 line-clamp-3">{offer.description}</p>
                  <div className="flex gap-2 mt-3">
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={pendingId === offer.id}
                      onClick={() => handleRemove(offer.id)}
                    >
                      {pendingId === offer.id ? '...' : 'Remove Post'}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={pendingId === offer.id}
                      onClick={() => handleDismiss(offer.id)}
                    >
                      {pendingId === offer.id ? '...' : 'Dismiss Report'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}
    </div>
  );
}
