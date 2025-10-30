'use client';

import { useEffect, useState } from 'react';

type Template = { id: string; name: string; createdAt: string };

export default function TemplatesPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const res = await fetch('/api/templates', { cache: 'no-store' });
      const data = await res.json();
      setTemplates(data.templates || []);
    } catch {
      setError('Failed to load templates');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Create failed');
      }
      setName('');
      await load();
    } catch (e: any) {
      setError(e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="p-8 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold">Templates</h1>
      <p className="mt-2 text-gray-600">
        Add a template name (we’ll attach styles later).
      </p>

      <form onSubmit={onSubmit} className="mt-6 flex gap-2">
        <input
          className="border rounded px-3 py-2 flex-1"
          placeholder="e.g. Confidential Diagonal"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          className="bg-black text-white px-4 py-2 rounded disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Saving…' : 'Add'}
        </button>
      </form>

      {error && <p className="text-red-600 mt-3">{error}</p>}

      <ul className="mt-6 space-y-2">
        {templates.map((t) => (
          <li key={t.id} className="border rounded p-3">
            <div className="font-medium">{t.name}</div>
            <div className="text-xs text-gray-500">
              Created {new Date(t.createdAt).toLocaleString()}
            </div>
          </li>
        ))}
        {templates.length === 0 && (
          <li className="text-gray-500">No templates yet.</li>
        )}
      </ul>
    </main>
  );
}
