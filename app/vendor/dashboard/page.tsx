import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import VendorPanel from '@/components/VendorPanel';
import SellerOrders from '@/components/SellerOrders';
import { inr, type Order, type Product, type Vendor } from '@/lib/types';
export const dynamic = 'force-dynamic';
export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=/vendor/dashboard');
  const { data: vendor } = await supabase.from('vendors').select('*').eq('owner_id', user.id).maybeSingle();
  if (!vendor) redirect('/vendor/register');
  const v = vendor as Vendor;
  const [{ data: products }, { data: orders }, { data: payouts }] = await Promise.all([
    supabase.from('products').select('*').eq('vendor_id', v.id).order('created_at', { ascending: false }),
    supabase.from('orders').select('*, order_items(*)').eq('vendor_id', v.id).order('created_at', { ascending: false }),
    supabase.from('payouts').select('*').eq('vendor_id', v.id),
  ]);
  const os = (orders ?? []) as Order[]; const ps = (products ?? []) as Product[];
  const today = new Date().toDateString();
  const valid = os.filter((o) => !['cancelled','rejected'].includes(o.status));
  const sales = valid.reduce((s,o)=>s+Number(o.subtotal),0);
  const commission = valid.reduce((s,o)=>s+Number(o.commission_amount),0);
  const earnings = valid.reduce((s,o)=>s+Number(o.seller_earning ?? (o.subtotal-o.commission_amount)),0);
  const paid = (payouts ?? []).filter((p:any)=>p.status==='paid').reduce((s:number,p:any)=>s+Number(p.amount),0);
  const available = valid.filter((o)=>o.status==='delivered')
    .reduce((s,o)=>s+Number(o.seller_earning ?? (o.subtotal-o.commission_amount)),0) - paid;
  const perf = new Map<string,{name:string;qty:number;revenue:number}>();
  os.forEach(o=>(o.order_items??[]).forEach(i=>{const x=perf.get(i.name)??{name:i.name,qty:0,revenue:0};
    x.qty+=i.qty; x.revenue+=i.qty*Number(i.price); perf.set(i.name,x);}));
  const top=[...perf.values()].sort((a,b)=>b.revenue-a.revenue).slice(0,5);
  const max=Math.max(1,...top.map(x=>x.revenue));
  const stats:[string,string][]=[
    ['Total sales',inr(sales)],['Today’s orders',String(os.filter(o=>new Date(o.created_at).toDateString()===today).length)],
    ['Pending orders',String(os.filter(o=>['placed','accepted','preparing','ready'].includes(o.status)).length)],
    ['Completed orders',String(os.filter(o=>o.status==='delivered').length)],
    ['Cancelled / rejected',String(os.filter(o=>['cancelled','rejected'].includes(o.status)).length)],
    ['Total earnings',inr(earnings)],[`ROSE21 commission (${v.commission_pct}%)`,inr(commission)],
    ['Available payout',inr(Math.max(0,available))]];
  const banner={pending:'Waiting for admin approval. Add products now — they go live after approval.',
    rejected:'Your shop was not approved. Contact ROSE21 support.',approved:'Your shop is live on ROSE21.',
    suspended:'Your shop is suspended. Contact ROSE21 admin.'}[v.status];
  return <div className="dash-shell">
    <aside className="dash-side"><p className="eyebrow dark">ROSE21 Seller Hub</p>
      <h1>{v.shop_name}</h1><p>{v.owner_name} · {v.city}</p>
      <nav><a href="#overview">Overview</a><a href="#orders">Orders</a><a href="#products">Products</a>
      <a href="#add-product">Add product</a><a href="#wallet">Wallet & payouts</a>
      <a href={`/vendors/${v.id}`}>View customer shop</a></nav>
      <p className="fine">Commission {v.commission_pct}% · Example: ₹1,000 sale → ROSE21 {inr(1000*v.commission_pct/100)}, you {inr(1000*(1-v.commission_pct/100))}</p>
    </aside>
    <div className="dash-main" id="overview">
      <p className="dash-card">{banner}</p>
      <div className="stat-grid">{stats.map(([k,val])=>
        <div className="stat-card" key={k}><span>{k}</span><strong>{val}</strong></div>)}</div>
      <section className="dash-card"><h2 className="dash-h2">Product performance</h2>
        {top.length===0?<p>No sales yet.</p>:top.map(x=><div className="bar-row" key={x.name}>
          <span>{x.name} ({x.qty} sold)</span><div className="bar"><i style={{width:`${x.revenue/max*100}%`}}/></div>
          <strong>{inr(x.revenue)}</strong></div>)}
      </section>
      <section id="wallet" className="dash-card"><h2 className="dash-h2">Seller wallet</h2>
        <p>Available payout <strong>{inr(Math.max(0,available))}</strong> · Paid out {inr(paid)} ·
        Bank: {v.bank_holder||'not added'} {v.bank_ifsc?`· IFSC ${v.bank_ifsc}`:''}</p>
        <p className="fine">Payouts are released by ROSE21 admin to your bank account after delivery.</p></section>
      <section id="orders"><h2 className="dash-h2">Orders ({os.length})</h2>
        <SellerOrders vendor={v} orders={os}/></section>
      <VendorPanel vendor={v} products={ps}/>
    </div></div>;
}
