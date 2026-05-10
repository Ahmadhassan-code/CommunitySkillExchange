'use client';
import { useEffect, useState } from 'react';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { Session } from '@/types';
import SessionCard from '@/components/sessions/SessionCard';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

export default function SessionsPage() {
  const [pending,  setPending]  = useState<Session[]>([]);
  const [upcoming, setUpcoming] = useState<Session[]>([]);
  const [past,     setPast]     = useState<Session[]>([]);

  useEffect(() => {
    api.get('/sessions/pending').then(r  => setPending(r.data.data)).catch(console.error);
    api.get('/sessions/upcoming').then(r => setUpcoming(r.data.data)).catch(console.error);
    api.get('/sessions/past').then(r     => setPast(r.data.data)).catch(console.error);
  }, []);

  const empty = (msg: string) => <p className="text-sm" style={{ color: '#6b7280' }}>{msg}</p>;

  return (
    <div className="space-y-5">
      <h1 className={`text-2xl font-extrabold ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
        My Sessions
      </h1>
      <Tabs defaultValue="pending">
        <TabsList className="bg-white border rounded-xl" style={{ borderColor: '#e0dbd2' }}>
          <TabsTrigger value="pending">Proposed ({pending.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({upcoming.length})</TabsTrigger>
          <TabsTrigger value="past">Past ({past.length})</TabsTrigger>
        </TabsList>
        <TabsContent value="pending" className="mt-4">
          {pending.length === 0  ? empty('No proposed sessions.')  : <div className="grid gap-3 sm:grid-cols-2">{pending.map(s  => <SessionCard key={s.id} session={s} />)}</div>}
        </TabsContent>
        <TabsContent value="upcoming" className="mt-4">
          {upcoming.length === 0 ? empty('No upcoming sessions.')  : <div className="grid gap-3 sm:grid-cols-2">{upcoming.map(s => <SessionCard key={s.id} session={s} />)}</div>}
        </TabsContent>
        <TabsContent value="past" className="mt-4">
          {past.length === 0     ? empty('No past sessions.')      : <div className="grid gap-3 sm:grid-cols-2">{past.map(s     => <SessionCard key={s.id} session={s} />)}</div>}
        </TabsContent>
      </Tabs>
    </div>
  );
}
