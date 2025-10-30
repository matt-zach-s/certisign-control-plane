'use client';

import { useEffect, useState } from 'react';

type Customer = { id: string; name: string; slug: string; createdAt: string };

export default function CustomersPage() {
  const [items, setItems] = useState<Customer[]>([]);
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string|null>(null);

  async function load() {
    setError(null);
    const res = await fetch('/api/customers', { cache: 'no-store' });
    const data = await res.json();
    setItems(data.customers || []);
  }

  useEffect(() => { load(); }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, slug }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Create failed');
      setName(''); setSlug('');
      await load();
    } catch (e:any) { setError(e.message); } finally { setLoading(false); }
  }

  return (
    <main className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold">Customers</h1>
      <form onSubmit={onSubmit} className="mt-6 flex gap-2">
        <input className="border rounded px-3 py-2" placeholder="Acme Corp" value={name} onChange={e=>setName(e.target.value)} />
        <input className="border rounded px-3 py-2" placeholder="acme" value={slug} onChange={e=>setSlug(e.target.value)} />
        <button className="bg-black text-white px-4 py-2 rounded disabled:opacity-50" disabled={loading}>
          {loading ? 'Saving…' : 'Add'}
        </button>
      </form>
      {error && <p className="text-red-600 mt-3">{error}</p>}

      <ul className="mt-6 space-y-2">
        {items.map(c => (
          <li key={c.id} className="border rounded p-3 flex justify-between">
            <div>
              <div className="font-medium">{c.name}</div>
              <div className="text-xs text-gray-500">{c.slug} • {new Date(c.createdAt).toLocaleString()}</div>
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="text-gray-500">No customers yet.</li>}
      </ul>
    </main>
  );
}
