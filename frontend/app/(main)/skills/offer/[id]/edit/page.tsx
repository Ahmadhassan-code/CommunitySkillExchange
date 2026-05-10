'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { getUser } from '@/lib/auth';

const fraunces = Fraunces({ subsets: ['latin'], weight: ['800'] });

const inputBase: React.CSSProperties = {
  width: '100%', padding: '0.75rem 1rem', background: '#fff',
  border: '1.5px solid #e0dbd2', borderRadius: '12px',
  fontSize: '0.95rem', color: '#1c1c1c', outline: 'none', fontFamily: 'inherit',
};
const focusOn  = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.currentTarget.style.borderColor = '#2a6b50';
  e.currentTarget.style.boxShadow   = '0 0 0 3px rgba(42,107,80,.12)';
};
const focusOff = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
  e.currentTarget.style.borderColor = '#e0dbd2';
  e.currentTarget.style.boxShadow   = 'none';
};

export default function EditSkillOfferPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [form,    setForm]    = useState({ title: '', description: '', location: '' });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');
  const [docId,   setDocId]   = useState('');

  useEffect(() => {
    api.get(`/skill-offers?filters[id][$eq]=${id}&populate=user&pagination[limit]=1`)
      .then(r => {
        const items = r.data.data;
        if (!items?.length) { setError('Failed to load offer.'); return; }
        const o = items[0];
        setDocId(o.documentId);
        setForm({ title: o.title, description: o.description, location: o.location || '' });
        if (getUser()?.id !== o.user?.id) router.push(`/skills/offer/${id}`);
      })
      .catch(() => setError('Failed to load offer.'));
  }, [id]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault(); setLoading(true); setError('');
    try {
      await api.put(`/skill-offers/${docId}`, { data: form });
      router.push(`/skills/offer/${id}`);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Update failed');
    } finally { setLoading(false); }
  }

  async function handleDelete() {
    if (!confirm('Delete this skill offer?')) return;
    setLoading(true);
    try {
      await api.delete(`/skill-offers/${docId}`);
      router.push('/skills');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Delete failed');
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl p-8" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
        <h1 className={`text-2xl font-extrabold mb-6 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          Edit Skill Offer
        </h1>
        <form onSubmit={handleSave} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Title</label>
            <input style={inputBase} value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              required onFocus={focusOn} onBlur={focusOff} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Description</label>
            <textarea rows={4} style={{ ...inputBase, resize: 'vertical', minHeight: '100px' }}
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              required onFocus={focusOn} onBlur={focusOff} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Location</label>
            <input style={inputBase} value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              onFocus={focusOn} onBlur={focusOff} />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-3 flex-wrap">
            <button type="submit" disabled={loading}
              style={{ padding: '.65rem 1.4rem', background: '#1a3d2b', color: '#fff', border: 'none',
                borderRadius: '10px', fontSize: '.875rem', fontWeight: '600', cursor: 'pointer',
                fontFamily: 'inherit', opacity: loading ? 0.75 : 1 }}>
              {loading ? 'Saving…' : 'Save'}
            </button>
            <button type="button" onClick={handleDelete} disabled={loading}
              style={{ padding: '.65rem 1.4rem', background: '#dc2626', color: '#fff', border: 'none',
                borderRadius: '10px', fontSize: '.875rem', fontWeight: '600', cursor: 'pointer',
                fontFamily: 'inherit' }}>
              Delete
            </button>
            <button type="button" onClick={() => router.back()}
              style={{ padding: '.65rem 1.4rem', background: 'transparent', color: '#6b7280',
                border: '1.5px solid #e0dbd2', borderRadius: '10px', fontSize: '.875rem',
                fontWeight: '500', cursor: 'pointer', fontFamily: 'inherit' }}>
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
