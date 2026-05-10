'use client';

import { useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface Category {
  id: number;
  name: string;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newName, setNewName] = useState('');
  const [pendingId, setPendingId] = useState<number | null>(null);

  const fetchCategories = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError('');
    try {
      const res = await api.get<{ data: Category[] }>('/categories');
      setCategories(res.data.data);
    } catch {
      setError('Failed to load categories.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    setPendingId(-1);
    setError('');
    try {
      await api.post('/categories', { data: { name: trimmed } });
      setNewName('');
      await fetchCategories(true);
    } catch {
      setError('Failed to add category.');
    } finally {
      setPendingId(null);
    }
  };

  const handleDelete = (id: number) => async () => {
    setPendingId(id);
    setError('');
    try {
      await api.delete(`/categories/${id}`);
      await fetchCategories(true);
    } catch {
      setError('Failed to delete category.');
    } finally {
      setPendingId(null);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-semibold">Categories</h1>

      <form onSubmit={handleAdd} className="mt-4 flex gap-2">
        <Input
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Category name"
          className="max-w-xs"
        />
        <Button type="submit" disabled={pendingId !== null}>
          {pendingId === -1 ? 'Adding...' : 'Add'}
        </Button>
      </form>

      {error && <p className="mt-2 text-red-500 text-sm">{error}</p>}

      {loading ? (
        <p className="mt-4 text-slate-500 text-sm">Loading...</p>
      ) : (
        <div className="mt-4 space-y-1">
          {categories.length === 0 ? (
            <p className="text-slate-500 text-sm">No categories found.</p>
          ) : (
            categories.map((c) => (
              <div
                key={c.id}
                className="flex justify-between items-center p-2 border rounded"
              >
                <span>{c.name}</span>
                <Button
                  size="sm"
                  variant="destructive"
                  disabled={pendingId !== null}
                  aria-label={`Delete ${c.name}`}
                  onClick={handleDelete(c.id)}
                >
                  {pendingId === c.id ? '...' : 'Delete'}
                </Button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
