'use client';
import { useEffect, useState } from 'react';
import api from '@/lib/api';

interface FilterPanelProps {
  onFilter: (params: { search: string; category: string; location: string }) => void;
}

const fieldStyle: React.CSSProperties = {
  padding: '0.65rem 1rem', background: '#fff',
  border: '1.5px solid #e0dbd2', borderRadius: '12px',
  fontSize: '0.875rem', color: '#1c1c1c', outline: 'none',
  width: '100%', fontFamily: 'inherit',
  transition: 'border-color .2s, box-shadow .2s',
};

function focusOn(e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) {
  e.currentTarget.style.borderColor = '#2a6b50';
  e.currentTarget.style.boxShadow   = '0 0 0 3px rgba(42,107,80,.12)';
}
function focusOff(e: React.FocusEvent<HTMLInputElement | HTMLSelectElement>) {
  e.currentTarget.style.borderColor = '#e0dbd2';
  e.currentTarget.style.boxShadow   = 'none';
}

export default function FilterPanel({ onFilter }: FilterPanelProps) {
  const [categories, setCategories] = useState<{ id: number; name: string }[]>([]);
  const [search,   setSearch]   = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    api.get('/categories')
      .then(r => setCategories(r.data.data))
      .catch(err => console.error('Failed to load categories', err));
  }, []);

  function handleApply() { onFilter({ search, category, location }); }
  function handleReset() {
    setSearch(''); setCategory(''); setLocation('');
    onFilter({ search: '', category: '', location: '' });
  }

  return (
    <div
      className="flex flex-wrap gap-3 items-end p-4 rounded-2xl"
      style={{ background: '#fff', border: '1px solid rgba(26,61,43,.06)' }}
    >
      <div className="flex-1 min-w-40">
        <input
          style={fieldStyle} placeholder="Search skills…"
          value={search} onChange={e => setSearch(e.target.value)}
          onFocus={focusOn} onBlur={focusOff}
        />
      </div>
      <div className="w-40">
        <select
          style={fieldStyle} value={category} onChange={e => setCategory(e.target.value)}
          onFocus={focusOn} onBlur={focusOff}
        >
          <option value="">Category</option>
          {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
        </select>
      </div>
      <div className="w-36">
        <input
          style={fieldStyle} placeholder="Location"
          value={location} onChange={e => setLocation(e.target.value)}
          onFocus={focusOn} onBlur={focusOff}
        />
      </div>
      <button
        onClick={handleApply}
        style={{
          padding: '0.65rem 1.25rem', background: '#1a3d2b', color: '#fff',
          border: 'none', borderRadius: '12px', fontSize: '0.875rem',
          fontWeight: '600', cursor: 'pointer', fontFamily: 'inherit',
        }}
      >Search</button>
      <button
        onClick={handleReset}
        style={{
          padding: '0.65rem 1.25rem', background: 'transparent', color: '#6b7280',
          border: '1.5px solid #e0dbd2', borderRadius: '12px', fontSize: '0.875rem',
          fontWeight: '500', cursor: 'pointer', fontFamily: 'inherit',
        }}
      >Clear</button>
    </div>
  );
}
