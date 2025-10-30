'use client';

import { useEffect, useState } from 'react';

type Customer = { id: string; name: string; slug: string };
type Deployment = {
  id: string; name: string; region: string | null; agentVersion: string | null;
  status: 'PROVISIONING'|'HEALTHY'|'DEGRADED'|'STOPPED';
  createdAt: string;
  customer: Customer;
};

export default function DeploymentsPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [items, setItems] = useState<Deployment[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [name, setName] = useState('');
  const [region, setRegion] = useState('us-east-1');
  const [agentVersion, setAgentVersion] = useState('1.0.0');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string|null>(null);

  async function load() {
    setError(null);
    const [cRes, dRes] = await Promise.all([
      fetch('/api/customers', { cache: 'no-store' }),
      fetch('/api/deployments', { cache: 'no-store' }),
    ]);
    const customersJson = await cRes.json();
    const deploymentsJson = await dRes.json();
    setCustomers(customersJson.customers || []);
    setItems(deploymentsJson.deployments || []);
  }

  useEffect(() => { load(); }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError(null);
    try {
      const res = await fetch('/api/deployments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerId, name, region, agentVersion }),
      });
      if (!res.ok) throw new Error((await res.json()).error || 'Create failed');
      setName('');
      await load();
    } catch (e:any) { setError(e.message); } finally { setLoading(false); }
  }

  return (
    <main className="p-8 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold">Deployments</h1>

      <form onSubmit={onSubmit} className="mt-6 grid grid-cols-1 md:grid-cols-5 gap-2">
        <select className="border rounded px-3 py-2" value={customerId} onChange={e=>setCustomerId(e.target.value)}>
          <option value="">Select customer…</option>
          {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <input className="border rounded px-3 py-2" placeholder="Agent name (e.g. primary)" value={name} onChange={e=>setName(e.target.value)} />
        <input className="border rounded px-3 py-2" placeholder="Region" value={region} onChange={e=>setRegion(e.target.value)} />
        <input className="border rounded px-3 py-2" placeholder="Agent version" value={agentVersion} onChange={e=>setAgentVersion(e.target.value)} />
        <button className="bg-black text-white px-4 py-2 rounded disabled:opacity-50" disabled={loading || !customerId || !name}>
          {loading ? 'Creating…' : 'Create'}
        </button>
      </form>

      {error && <p className="text-red-600 mt-3">{error}</p>}

      <ul className="mt-6 space-y-2">
        {items.map(d => (
          <li key={d.id} className="border rounded p-3">
            <div className="flex justify-between">
              <div>
                <div className="font-medium">{d.name} <span className="text-xs text-gray-500">({d.customer.name})</span></div>
                <div className="text-xs text-gray-500">
                  {d.region || 'region?'} • v{d.agentVersion || '—'} • {d.status}
                </div>
              </div>
              <div className="text-xs text-gray-500">{new Date(d.createdAt).toLocaleString()}</div>
            </div>
          </li>
        ))}
        {items.length === 0 && <li className="text-gray-500">No deployments yet.</li>}
      </ul>
    </main>
  );
}
