import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AdminActions, { AdminOrderActions, AdminProductActions } from '@/components/AdminActions';
import { DELIVERY_LABEL, inr, statusLabel, type Order, type Product, type Vendor } from '@/lib/types';
export const dynamic = 'force-dynamic';
export default async function Admin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=/admin');
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') redirect('/');
  const [{ data: vData }, { data: pData }, { data: oData }, { data: cData }, { data: rData }] = await Promise.all([
    supabase.from('vendors').select('*').order('created_at', { ascending: false }),
    supabase.from('products').select('*').order('created_at', { ascending: false }),
    supabase.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }),
    supabase.from('complaints').select('*').order('created_at', { ascending: false }),
    supabase.from('reviews').select('*').order('created_at', { ascending: false }),
  ]);
  const vendors = (vData ?? []) as Vendor[]; const products = (pData ?? []) as Product[];
  const orders = (oData ?? []) as Order[];
  const shop = (id: string) => vendors.find((v) => v.id === id)?.shop_name ?? 'Shop';
  const valid = orders.filter((o) => !['cancelled','rejected'].includes(o.status));
  const revenue = valid.reduce((s,o)=>s+Number(o.commission_amount),0);
  const gmv = valid.reduce((s,o)=>s+Number(o.total),0);
  const stats:[string,string][]=[['Platform GMV',inr(gmv)],['ROSE21 commission revenue',inr(revenue)],
    ['Sellers',String(vendors.length)],['Pending sellers',String(vendors.filter(v=>v.status==='pending').length)],
    ['Products',String(products.length)],['Orders',String(orders.length)],
    ['Pending payouts',inr(valid.filter(o=>o.status==='delivered'&&o.payout_status!=='paid')
      .reduce((s,o)=>s+Number(o.seller_earning??(o.subtotal-o.commission_amount)),0))],
    ['Complaints',String((cData??[]).length)]];
  return <div className="dash-shell">
    <aside className="dash-side"><p className="eyebrow dark">ROSE21 Admin</p><h1>Marketplace control</h1>
      <nav><a href="#sellers">Sellers</a><a href="#products">Product approvals</a><a href="#orders">Orders & delivery</a>
      <a href="#complaints">Complaints & reviews</a></nav>
      <p className="fine">Delivery charges: 0–3km ₹49 · 3–5km ₹69 · 5–8km ₹89 · above custom.</p></aside>
    <div className="dash-main">
      <div className="stat-grid">{stats.map(([k,val])=>
        <div className="stat-card" key={k}><span>{k}</span><strong>{val}</strong></div>)}</div>
      <section id="sellers"><h2 className="dash-h2">Sellers ({vendors.length})</h2>
        <div className="space-y-4">{vendors.map((v) => {
          const vo = valid.filter(o=>o.vendor_id===v.id);
          const rating = (rData??[]).filter((r:any)=>r.vendor_id===v.id);
          const avg = rating.length ? (rating.reduce((s:number,r:any)=>s+r.rating,0)/rating.length).toFixed(1) : '—';
          return <article key={v.id} className="dash-card">
            <strong>{v.shop_name}</strong> <span className="pill">{v.status}</span>
            <p className="text-sm">{v.owner_name} · {v.phone}{v.email?` · ${v.email}`:''} · {v.address}, {v.city} {v.pincode??''}</p>
            <p className="text-sm text-ink/70">{DELIVERY_LABEL[v.delivery_mode]} · fee {inr(v.delivery_fee)} ·
              Orders {vo.length} · Sales {inr(vo.reduce((s,o)=>s+Number(o.subtotal),0))} · Rating ★ {avg} ({rating.length})</p>
            <p className="text-sm text-ink/70">Bank: {v.bank_holder||'—'} {v.bank_ifsc?`· IFSC ${v.bank_ifsc}`:''}
              {v.document_url && <> · <a className="underline" target="_blank" rel="noreferrer" href={v.document_url}>View document</a></>}</p>
            <AdminActions id={v.id} status={v.status} commission={v.commission_pct}/></article>; })}
        </div></section>
      <section id="products"><h2 className="dash-h2">Product listings ({products.length})</h2>
        <div className="space-y-3">{products.map((p)=><article key={p.id} className="dash-card flex flex-wrap items-center gap-3">
          {p.photo_url && /* eslint-disable-next-line @next/next/no-img-element */
            <img src={p.photo_url} alt="" className="h-16 w-16 rounded-xl object-cover"/>}
          <div className="min-w-0 flex-1"><strong>{p.name}</strong>
            <p className="text-sm">{shop(p.vendor_id)} · {p.category} · {inr(p.price)} · stock {p.stock} ·
            {p.is_active?' Active':' Inactive'} · Approval: {p.approval_status??'legacy'}</p></div>
          <AdminProductActions id={p.id}/></article>)}
          {products.length===0&&<p className="empty">No seller products yet.</p>}</div></section>
      <section id="orders"><h2 className="dash-h2">Orders & delivery ({orders.length})</h2>
        <div className="space-y-3">{orders.map((o)=><article key={o.id} className="dash-card">
          <strong>#{o.id.slice(0,8)} · {shop(o.vendor_id)} · {statusLabel(o.status)}</strong>
          <p className="text-sm">{(o.order_items??[]).map(i=>`${i.qty} × ${i.name}`).join(', ')} ·
            Total {inr(o.total)} · Commission {inr(o.commission_amount)} ·
            Seller {inr(o.seller_earning??(o.subtotal-o.commission_amount))} · Payout {o.payout_status??'pending'}</p>
          <p className="text-sm text-ink/70">{o.customer_name??''} {o.customer_phone??''} — {o.delivery_address}</p>
          {(o.card_message||o.notes) && <p className="text-sm">✍️ {o.card_message?`Handwritten card: “${o.card_message}”`:`Note: ${o.notes}`}</p>}
          <AdminOrderActions id={o.id} status={o.status}/></article>)}
          {orders.length===0&&<p className="empty">No orders yet.</p>}</div></section>
      <section id="complaints" className="dash-card"><h2 className="dash-h2">Complaints & reviews</h2>
        {(cData??[]).map((c:any)=><p key={c.id} className="text-sm">⚠ {shop(c.vendor_id)}: {c.message} ({c.status})</p>)}
        {(rData??[]).map((r:any)=><p key={r.id} className="text-sm">★ {r.rating} {shop(r.vendor_id)}: {r.comment??''}</p>)}
        {!(cData??[]).length && !(rData??[]).length && <p>None yet. (Needs marketplace.sql for these tables.)</p>}
      </section>
    </div></div>;
}
