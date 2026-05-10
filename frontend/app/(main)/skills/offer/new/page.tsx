'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';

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

export default function NewSkillOfferPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [form,    setForm]    = useState({ title: '', description: '', category: '', location: '' });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  useEffect(() => {
    api.get('/categories').then(r => setCategories(r.data.data)).catch(console.error);
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await api.post('/skill-offers', { data: form });
      router.push('/skills');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to post skill');
    } finally { setLoading(false); }
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl p-8" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
        <h1 className={`text-2xl font-extrabold mb-6 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          Offer a Skill
        </h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Title *</label>
            <input style={inputBase} value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              required placeholder="e.g. Python tutoring for beginners" onFocus={focusOn} onBlur={focusOff} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Description *</label>
            <textarea
              rows={4}
              style={{ ...inputBase, resize: 'vertical', minHeight: '100px' }}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              required
              placeholder="Describe what you'll teach and how…"
              onFocus={focusOn} onBlur={focusOff}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Category *</label>
            <select style={inputBase} value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
              required onFocus={focusOn} onBlur={focusOff}>
              <option value="">Select category</option>
              {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Location (optional)</label>
            <input style={inputBase} value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              placeholder="City or 'Remote'" onFocus={focusOn} onBlur={focusOff} />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <p className="text-xs" style={{ color: '#6b7280' }}>
            Your skill will be reviewed by an admin before going live.
          </p>
          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', padding: '.875rem', background: '#1a3d2b', color: '#fff',
              border: 'none', borderRadius: '12px', fontSize: '1rem', fontWeight: '600',
              cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'inherit',
              opacity: loading ? 0.75 : 1, boxShadow: '0 4px 20px rgba(26,61,43,.2)',
            }}
          >
            {loading ? 'Submitting…' : 'Submit Skill'}
          </button>
        </form>
      </div>
    </div>
  );
}
