'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { inr, type Product, type Vendor } from '@/lib/types';
import CardMessageField from './CardMessageField';
import AddonPicker, { selectedAddons, WRAP_STYLES } from './AddonPicker';
export default function ShopOrder({ vendor, product }: { vendor: Vendor; product: Product }) {
  const router = useRouter(); const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState(''); const [busy, setBusy] = useState(false);
  const [wantCard, setWantCard] = useState(false);
  const [cardMessage, setCardMessage] = useState('');
  const [cardError, setCardError] = useState('');
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [wrapStyle, setWrapStyle] = useState(WRAP_STYLES[0]);
  const addons = selectedAddons(picked, wrapStyle);
  const wa = `https://wa.me/91${vendor.phone.replace(/\D/g,'').slice(-10)}?text=${encodeURIComponent(
    `Namaste ${vendor.shop_name}, I want to order ${product.name} (${inr(product.price)}) from ROSE21.` +
    (wantCard && cardMessage.trim() ? `\n• Personalised message card — add-on, price to be confirmed\n  ✍️ Handwritten card message: "${cardMessage.trim()}"` : '') +
    addons.map((a) => `\n• ${a.name}${a.meta ? ` (${a.meta})` : ''} — add-on, price to be confirmed`).join(''))}`;
  async function place(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (wantCard && !cardMessage.trim()) {
      setCardError('Please write what you want on this card.');
      document.getElementById(`shop-card-${product.id}`)?.focus(); return;
    }
    setCardError(''); setBusy(true); setMsg('');
    const f = new FormData(e.currentTarget); const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) { router.push(`/login?next=/vendors/${vendor.id}`); return; }
    const qty = Math.max(1, Number(f.get('qty') || 1));
    const subtotal = product.price * qty; // add-ons: price confirmed later, not in total
    const commission = Math.round(subtotal * Number(vendor.commission_pct) / 100);
    const base: any = { customer_id: user.id, vendor_id: vendor.id, status: 'placed',
      delivery_type: vendor.delivery_mode === 'self' ? 'self' : 'platform',
      delivery_address: String(f.get('address')), delivery_fee: vendor.delivery_fee,
      subtotal, total: subtotal + Number(vendor.delivery_fee), commission_amount: commission, payment: 'cod' };
    const noteText = [wantCard ? `Personalised message card: "${cardMessage.trim()}"` : '',
      ...addons.map((a) => `${a.name}${a.meta ? ` (${a.meta})` : ''} — add-on, price to be confirmed`),
      String(f.get('notes') || '')].filter(Boolean).join(' | ') || null;
    const extra = { customer_name: String(f.get('name')), customer_phone: String(f.get('phone')),
      notes: noteText, delivery_slot: String(f.get('slot') || '') || null,
      seller_earning: subtotal - commission, payout_status: 'pending' };
    let { data, error } = await supabase.from('orders').insert({ ...base, ...extra,
      card_message: wantCard ? cardMessage.trim() : null }).select('id').single();
    if (error && /column/i.test(error.message))
      ({ data, error } = await supabase.from('orders').insert({ ...base, ...extra }).select('id').single());
    if (error && /column/i.test(error.message))
      ({ data, error } = await supabase.from('orders').insert(base).select('id').single());
    if (error || !data) { setMsg(error?.message ?? 'Order failed'); setBusy(false); return; }
    const items: any[] = [{ order_id: data.id, product_id: product.id, name: product.name, price: product.price, qty }];
    if (wantCard) items.push({ order_id: data.id, product_id: null,
      name: `Personalised message card: "${cardMessage.trim()}"`, price: 0, qty: 1 });
    addons.forEach((a) => items.push({ order_id: data.id, product_id: null,
      name: `${a.name}${a.meta ? ` (${a.meta})` : ''} — add-on, price to be confirmed`, price: 0, qty: 1 }));
    const { error: itemError } = await supabase.from('order_items').insert(items);
    setBusy(false);
    setMsg(itemError ? itemError.message :
      `Order placed ✓ #${data.id.slice(0,8)}. Seller will accept it in Seller Hub. Pay on delivery / UPI after confirmation.`);
    router.refresh();
  }
  return <div className="mt-3">
    <div className="flex flex-wrap gap-2">
      <button className="btn btn-small" disabled={!vendor.is_open} onClick={() => setOpen(!open)}>
        {vendor.is_open ? 'Order now' : 'Shop closed'}</button>
      <a className="btn-quiet" href={wa} target="_blank" rel="noreferrer">WhatsApp shop</a></div>
    {open && <form onSubmit={place} className="mt-3 space-y-1 text-left">
      <label>Your name</label><input name="name" required />
      <label>Mobile</label><input name="phone" required inputMode="tel" pattern="[0-9+ ]{10,15}" />
      <label>Delivery address</label><textarea name="address" required rows={2} />
      <div className="two-col"><div><label>Qty</label><input name="qty" type="number" min={1} max={product.stock} defaultValue={1} /></div>
      <div><label>Delivery slot</label><select name="slot"><option>Today — same day</option>
        <option>Tomorrow morning</option><option>Tomorrow evening</option></select></div></div>
      <label className="check-row"><input type="checkbox" checked={wantCard}
        onChange={(e) => { setWantCard(e.target.checked); setCardError(''); }} />
        Add Personalised message card</label>
      {wantCard && <CardMessageField id={`shop-card-${product.id}`} value={cardMessage} error={cardError}
        onChange={(v) => { setCardMessage(v); if (v.trim()) setCardError(''); }} />}
      <AddonPicker idPrefix={`shop-addon-${product.id}`} picked={picked} setPicked={setPicked}
        wrapStyle={wrapStyle} setWrapStyle={setWrapStyle} />
      <label>Other notes (optional)</label><input name="notes" />
      <button className="btn w-full" disabled={busy}>{busy ? 'Placing…' : `Place order · ${inr(product.price)} + delivery ${inr(vendor.delivery_fee)}`}</button>
    </form>}
    {msg && <p className="mt-2 text-sm">{msg}</p>}
  </div>;
}
