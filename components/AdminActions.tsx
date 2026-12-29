'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';

export default function AdminActions({ id, status, commission }: { id: string; status: string; commission: number }) {
  const router = useRouter();
  const [pct, setPct] = useState(String(commission));
  const [error, setError] = useState('');

  async function update(values: { status?: string; commission_pct?: number }) {
    const { error } = await createClient().from('vendors').update(values).eq('id', id);
    if (error) setError(error.message); else { setError(''); router.refresh(); }
  }

  return (
    <div className="mt-3 flex flex-wrap items-end gap-3">
      {status !== 'approved' && <button className="btn" onClick={() => update({ status: 'approved' })}>Approve</button>}
      {status !== 'rejected' && <button className="btn-quiet" onClick={() => update({ status: 'rejected' })}>Reject</button>}
      <div className="w-28">
        <label htmlFor={`c-${id}`}>Commission %</label>
        <input id={`c-${id}`} type="number" min={0} max={100} step="0.5" value={pct} onChange={(e) => setPct(e.target.value)} />
      </div>
      <button className="btn-quiet" onClick={() => update({ commission_pct: Number(pct) })}>Save commission</button>
      {error && <p className="note-error w-full" role="alert">{error}</p>}
    </div>
  );
}
