'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { uploadImage } from '@/lib/upload';
import { ORDER_FLOW, inr, statusLabel, type Order, type Vendor } from '@/lib/types';

export default function SellerOrders({ vendor, orders }: { vendor: Vendor; orders: Order[] }) {
  const router = useRouter(); const supabase = createClient(); const [error, setError] = useState('');
  useEffect(() => { // realtime refresh when orders change (if realtime enabled)
    const ch = supabase.channel('seller-orders').on('postgres_changes',
      { event: '*', schema: 'public', table: 'orders', filter: `vendor_id=eq.${vendor.id}` },
      () => router.refresh()).subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [router, supabase, vendor.id]);
  async function setStatus(o: Order, status: string) {
    const patch: any = { status };
    if (status === 'delivered') patch.payout_status = 'available';
    let { error } = await supabase.from('orders').update(patch).eq('id', o.id);
    if (error && /payout_status/.test(error.message))
      ({ error } = await supabase.from('orders').update({ status }).eq('id', o.id));
    if (error) setError(error.message); else router.refresh();
  }
  async function prepPhoto(o: Order, file: File) {
    try { const url = await uploadImage(file, vendor.owner_id);
      const { error } = await supabase.from('orders').update({ prep_photo_url: url }).eq('id', o.id);
      if (error) setError('Photo uploaded, but saving needs marketplace.sql migration: ' + error.message);
      else router.refresh();
    } catch (e: any) { setError(e.message); }
  }
  if (!orders.length) return <p className="empty">No orders yet. New customer orders will appear here instantly.</p>;
  return <div className="space-y-4">{error && <p className="note-error">{error}</p>}
    {orders.map((o) => { const idx = ORDER_FLOW.findIndex((s) => s.value === o.status);
      const next = ORDER_FLOW[idx + 1]; const earn = o.seller_earning ?? (o.subtotal - o.commission_amount);
      return <article key={o.id} className="dash-card">
        <div className="flex flex-wrap justify-between gap-2">
          <strong>#{o.id.slice(0, 8)} · {statusLabel(o.status)}</strong>
          <span>{new Date(o.created_at).toLocaleString('en-IN')}</span></div>
        <p className="mt-1 text-sm">{(o.order_items ?? []).map((i) => `${i.qty} × ${i.name}`).join(', ') || 'Order items'}</p>
        <p className="text-sm text-ink/70">Deliver to: {o.customer_name || 'Customer'} {o.customer_phone || ''} — {o.delivery_address}
          {o.delivery_slot ? ` · ${o.delivery_slot}` : ''} · {o.payment.toUpperCase()}</p>
        {(o.card_message || o.notes) && <p className="text-sm">✍️ {o.card_message ? `Handwritten card: “${o.card_message}”` : `Note: ${o.notes}`}</p>}
        <div className="order-steps">{ORDER_FLOW.map((s, i) =>
          <span key={s.value} className={i <= idx ? 'done' : ''}>{s.label}</span>)}</div>
        <p className="mt-2 text-sm">Total <strong>{inr(o.total)}</strong> · Commission −{inr(o.commission_amount)} ·
          You earn <strong>{inr(earn)}</strong> · Payout: {o.payout_status || 'pending'}</p>
        {o.prep_photo_url && /* eslint-disable-next-line @next/next/no-img-element */
          <img src={o.prep_photo_url} alt="Prepared bouquet" className="mt-2 h-28 rounded-xl object-cover" />}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {o.status === 'placed' && <>
            <button className="btn btn-small" onClick={() => setStatus(o, 'accepted')}>Accept order</button>
            <button className="btn-quiet" onClick={() => setStatus(o, 'rejected')}>Reject</button></>}
          {next && o.status !== 'placed' && o.status !== 'delivered' &&
            <button className="btn btn-small" onClick={() => setStatus(o, next.value)}>Mark {next.label}</button>}
          <label className="btn-quiet cursor-pointer">Upload preparation photo
            <input type="file" accept="image/*" className="hidden"
              onChange={(e) => e.target.files?.[0] && prepPhoto(o, e.target.files[0])} /></label>
        </div></article>; })}
  </div>;
}
