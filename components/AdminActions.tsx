'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
export default function AdminActions({ id, status, commission }: { id: string; status: string; commission: number }) {
  const router = useRouter(); const [pct, setPct] = useState(String(commission)); const [error, setError] = useState('');
  async function update(values: any) {
    let { error } = await createClient().from('vendors').update(values).eq('id', id);
    if (error && values.status === 'suspended') // pre-migration enum fallback
      ({ error } = await createClient().from('vendors').update({ status: 'rejected', is_open: false }).eq('id', id));
    if (error) setError(error.message); else { setError(''); router.refresh(); }
  }
  return <div className="mt-3 flex flex-wrap items-end gap-2">
    {status !== 'approved' && <button className="btn btn-small" onClick={() => update({ status: 'approved', is_open: true })}>Approve seller</button>}
    {status === 'approved' && <button className="btn-quiet" onClick={() => update({ status: 'suspended', is_open: false })}>Suspend</button>}
    {status !== 'rejected' && <button className="btn-quiet" onClick={() => update({ status: 'rejected', is_open: false })}>Reject</button>}
    <div className="w-28"><label>Commission %</label>
      <input type="number" min={0} max={100} step="0.5" value={pct} onChange={(e) => setPct(e.target.value)} /></div>
    <button className="btn-quiet" onClick={() => update({ commission_pct: Number(pct) })}>Save</button>
    {error && <p className="note-error w-full">{error}</p>}</div>;
}
export function AdminProductActions({ id }: { id: string }) {
  const router = useRouter(); const [error, setError] = useState('');
  async function set(v: string) {
    const { error } = await createClient().from('products')
      .update({ approval_status: v, is_active: v === 'approved' }).eq('id', id);
    if (error) setError(error.message + ' (run marketplace.sql)'); else router.refresh();
  }
  return <span className="inline-flex flex-wrap gap-2">
    <button className="btn btn-small" onClick={() => set('approved')}>Approve product</button>
    <button className="btn-quiet" onClick={() => set('rejected')}>Reject</button>
    {error && <span className="note-error">{error}</span>}</span>;
}
export function AdminOrderActions({ id, status }: { id: string; status: string }) {
  const router = useRouter(); const [error, setError] = useState('');
  async function act(kind: string) {
    const supabase = createClient(); let error: any = null;
    if (kind === 'payout') ({ error } = await supabase.from('orders').update({ payout_status: 'paid' }).eq('id', id));
    else if (kind === 'rider') {
      const rider = prompt('Delivery partner profile ID (rider account UUID)');
      if (!rider) return;
      ({ error } = await supabase.from('deliveries').upsert({ order_id: id, rider_id: rider, status: 'assigned' }, { onConflict: 'order_id' }));
      if (!error) await supabase.from('orders').update({ status: 'ready' }).eq('id', id);
    } else ({ error } = await supabase.from('orders').update({ status: kind }).eq('id', id));
    if (error) setError(error.message); else router.refresh();
  }
  return <span className="inline-flex flex-wrap gap-2">
    {status === 'ready' && <button className="btn-quiet" onClick={() => act('rider')}>Assign delivery partner</button>}
    {status === 'delivered' && <button className="btn-quiet" onClick={() => act('payout')}>Mark payout paid</button>}
    {error && <span className="note-error">{error}</span>}</span>;
}
