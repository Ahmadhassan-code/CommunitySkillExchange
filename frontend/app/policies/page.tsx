'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import api from '@/lib/api';

export default function PoliciesPage() {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/announcement')
      .then(r => setContent(r.data.data?.policies || ''))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b px-6 py-4 flex justify-between items-center">
        <Link href="/" className="font-semibold text-slate-800 text-lg">SkillsExchange</Link>
        <div className="flex gap-4 text-sm text-slate-500">
          <Link href="/about" className="hover:text-slate-800">About</Link>
          <Link href="/faq" className="hover:text-slate-800">FAQ</Link>
          <Link href="/policies" className="text-slate-900 font-medium">Policies</Link>
          <Link href="/login" className="hover:text-slate-800">Login</Link>
        </div>
      </header>
      <main className="max-w-2xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold mb-6">Policies</h1>
        {loading ? (
          <p className="text-slate-500 text-sm">Loading...</p>
        ) : content ? (
          <div className="prose prose-slate max-w-none whitespace-pre-wrap text-slate-700">{content}</div>
        ) : (
          <p className="text-slate-500 text-sm">No content yet.</p>
        )}
      </main>
    </div>
  );
}
