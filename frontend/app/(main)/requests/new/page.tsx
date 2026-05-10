'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { SkillOffer } from '@/types';
import SkillCard from '@/components/skills/SkillCard';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

const inputBase: React.CSSProperties = {
  width: '100%', padding: '0.75rem 1rem', background: '#fff',
  border: '1.5px solid #e0dbd2', borderRadius: '12px',
  fontSize: '0.95rem', color: '#1c1c1c', outline: 'none', fontFamily: 'inherit',
};
const focusOn  = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.currentTarget.style.borderColor = '#2a6b50';
  e.currentTarget.style.boxShadow   = '0 0 0 3px rgba(42,107,80,.12)';
};
const focusOff = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
  e.currentTarget.style.borderColor = '#e0dbd2';
  e.currentTarget.style.boxShadow   = 'none';
};

export default function NewRequestPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [form,    setForm]    = useState({ title: '', description: '', category: '' });
  const [matches, setMatches] = useState<SkillOffer[]>([]);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  useEffect(() => { api.get('/categories').then(r => setCategories(r.data.data)).catch(console.error); }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError('');
    try {
      const { data } = await api.post('/skill-requests', { data: form });
      if (data.matches?.length > 0) setMatches(data.matches);
      else router.push('/requests');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to post request');
    } finally { setLoading(false); }
  }

  if (matches.length > 0) {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="p-4 rounded-2xl" style={{ background: '#dcfce7', border: '1px solid #bbf7d0' }}>
          <p className="font-semibold text-sm" style={{ color: '#16a34a' }}>
            ✅ Request posted! We found some matches for you:
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {matches.map(o => <SkillCard key={o.id} offer={o} />)}
        </div>
        <Link href="/requests" style={{ display: 'inline-block', padding: '.6rem 1.4rem', background: '#fff',
          color: '#1a3d2b', border: '1.5px solid #e0dbd2', borderRadius: '10px',
          fontSize: '.875rem', fontWeight: '600' }}>
          View all requests
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl p-8" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
        <h1 className={`text-2xl font-extrabold mb-6 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          Request a Skill
        </h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>What do you need help with? *</label>
            <input style={inputBase} value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              required placeholder="e.g. Help with logo design"
              onFocus={focusOn} onBlur={focusOff} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Description *</label>
            <textarea rows={3} style={{ ...inputBase, resize: 'vertical', minHeight: '80px' }}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              required onFocus={focusOn} onBlur={focusOff} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Category *</label>
            <select style={inputBase} value={form.category}
              onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              required onFocus={focusOn} onBlur={focusOff}>
              <option value="">Select category</option>
              {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <button type="submit" disabled={loading}
            style={{ width: '100%', padding: '.875rem', background: '#1a3d2b', color: '#fff',
              border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
              opacity: loading ? 0.75 : 1, boxShadow: '0 4px 20px rgba(26,61,43,.2)' }}>
            {loading ? 'Posting…' : 'Post Request'}
          </button>
        </form>
      </div>
    </div>
  );
}
