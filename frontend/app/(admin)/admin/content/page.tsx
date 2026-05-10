'use client';

import { useState, useEffect } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AdminContentPage() {
  const [form, setForm] = useState({ faq: '', about: '', policies: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    api.get('/announcement')
      .then(r => {
        const d = r.data.data ?? {};
        setForm({
          faq: d.faq || '',
          about: d.about || '',
          policies: d.policies || '',
        });
      })
      .catch(() => setError('Failed to load site content.'))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError(''); setSuccess('');
    try {
      await api.put('/announcement', { data: form });
      setSuccess('Saved successfully.');
    } catch {
      setError('Failed to save.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div>
        <h1 className="text-2xl font-semibold">Site Content</h1>
        <p className="mt-4 text-slate-500 text-sm">Loading...</p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-semibold">Site Content</h1>
      <p className="text-sm text-slate-500 mt-1">Manage the About, FAQ and Policies pages.</p>

      <form onSubmit={handleSave} className="mt-4 space-y-4 max-w-2xl">
        <Tabs defaultValue="about">
          <TabsList>
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="faq">FAQ</TabsTrigger>
            <TabsTrigger value="policies">Policies</TabsTrigger>
          </TabsList>

          <TabsContent value="about" className="mt-3">
            <Label htmlFor="about">About Page Content</Label>
            <Textarea
              id="about"
              rows={12}
              value={form.about}
              onChange={e => setForm(f => ({ ...f, about: e.target.value }))}
              placeholder="Describe the platform, its mission and how it works..."
              className="mt-1"
            />
          </TabsContent>

          <TabsContent value="faq" className="mt-3">
            <Label htmlFor="faq">FAQ Content</Label>
            <Textarea
              id="faq"
              rows={12}
              value={form.faq}
              onChange={e => setForm(f => ({ ...f, faq: e.target.value }))}
              placeholder="Frequently asked questions and answers..."
              className="mt-1"
            />
          </TabsContent>

          <TabsContent value="policies" className="mt-3">
            <Label htmlFor="policies">Policies Content</Label>
            <Textarea
              id="policies"
              rows={12}
              value={form.policies}
              onChange={e => setForm(f => ({ ...f, policies: e.target.value }))}
              placeholder="Terms of use, privacy policy, community guidelines..."
              className="mt-1"
            />
          </TabsContent>
        </Tabs>

        {error && <p className="text-sm text-red-500">{error}</p>}
        {success && <p className="text-sm text-green-600">{success}</p>}

        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </form>
    </div>
  );
}
