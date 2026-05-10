'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Fraunces } from 'next/font/google';
import api from '@/lib/api';
import { getUser, saveAuth, getToken } from '@/lib/auth';
import ImageUpload from '@/components/shared/ImageUpload';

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

export default function EditProfilePage() {
  const router      = useRouter();
  const currentUser = getUser();
  const [form,    setForm]    = useState({ bio: '', location: '', image_url: '' });
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState('');

  useEffect(() => {
    if (currentUser)
      setForm({ bio: currentUser.bio || '', location: currentUser.location || '', image_url: currentUser.image_url || '' });
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError('');
    try {
      const { data } = await api.put(`/users/${currentUser?.id}`, form);
      saveAuth(getToken()!, data);
      router.push(`/profile/${currentUser?.id}`);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Save failed');
    } finally { setSaving(false); }
  }

  return (
    <div className="max-w-xl mx-auto">
      <div className="bg-white rounded-2xl p-8" style={{ border: '1px solid rgba(26,61,43,.06)' }}>
        <h1 className={`text-2xl font-extrabold mb-6 ${fraunces.className}`} style={{ color: '#1a3d2b' }}>
          Edit Profile
        </h1>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold mb-2" style={{ color: '#1a3d2b' }}>Profile Photo</label>
            <ImageUpload current={form.image_url} onUpload={url => setForm(f => ({ ...f, image_url: url }))} />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Bio</label>
            <textarea rows={4} style={{ ...inputBase, resize: 'vertical', minHeight: '100px' }}
              value={form.bio}
              onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
              placeholder="Tell others what skills you have and what you're looking to learn…"
              onFocus={focusOn} onBlur={focusOff}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1.5" style={{ color: '#1a3d2b' }}>Location (optional)</label>
            <input style={inputBase} value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              placeholder="City, Country or Remote"
              onFocus={focusOn} onBlur={focusOff}
            />
          </div>
          {error && <p className="text-sm text-red-500">{error}</p>}
          <div className="flex gap-3">
            <button type="submit" disabled={saving}
              style={{ padding: '.65rem 1.4rem', background: '#1a3d2b', color: '#fff', border: 'none',
                borderRadius: '10px', fontSize: '.875rem', fontWeight: '600',
                cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'inherit', opacity: saving ? 0.75 : 1 }}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
            <button type="button" onClick={() => router.push(`/profile/${currentUser?.id}`)}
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
