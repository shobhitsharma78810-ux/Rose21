'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { uploadImage } from '@/lib/upload';
import { CATEGORIES, inr, type Product, type Vendor } from '@/lib/types';

export default function VendorPanel({ vendor, products }: { vendor: Vendor; products: Product[] }) {
  const router = useRouter(); const supabase = createClient();
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [msg, setMsg] = useState('');
  async function toggleOpen() {
    const { error } = await supabase.from('vendors').update({ is_open: !vendor.is_open }).eq('id', vendor.id);
    if (error) setError(error.message); else router.refresh();
  }
  async function addProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); const form = e.currentTarget; setBusy(true); setError(''); setMsg('');
    const f = new FormData(form);
    try {
      const files = (f.getAll('photo') as File[]).filter((x) => x && x.size > 0);
      const images: string[] = [];
      for (const file of files.slice(0, 5)) images.push(await uploadImage(file, vendor.owner_id));
      const base: any = { vendor_id: vendor.id, name: String(f.get('name')),
        description: String(f.get('description') || '') || null, price: Number(f.get('price')),
        stock: Number(f.get('stock')), category: String(f.get('category')), photo_url: images[0] ?? null,
        is_active: f.get('is_active') === 'on' };
      const ext = { ...base, mrp: Number(f.get('mrp') || 0) || null, images,
        size: String(f.get('size') || '') || null, colour: String(f.get('colour') || '') || null,
        same_day: f.get('same_day') === 'on', approval_status: 'pending' };
      let { error } = await supabase.from('products').insert(ext);
      if (error && /column|category|check/i.test(error.message)) {
        // Pre-migration DB: old category check only allows legacy values.
        ({ error } = await supabase.from('products').insert({ ...base, category: 'bouquet',
          description: [base.description, `Category: ${base.category}`,
            ext.size && `Size: ${ext.size}`, ext.colour && `Colour: ${ext.colour}`,
            ext.mrp && `MRP ₹${ext.mrp}`, ext.same_day && 'Same-day delivery'].filter(Boolean).join(' · ') }));
        if (!error) setMsg('Product saved. Run supabase/marketplace.sql once for full category/approval fields.');
      }
      if (error) throw error;
      form.reset(); router.refresh();
    } catch (err: any) { setError(err.message ?? 'Could not save the product.'); }
    setBusy(false);
  }
  async function patch(id: string, values: any) {
    const { error } = await supabase.from('products').update(values).eq('id', id);
    if (error) setError(error.message); else router.refresh();
  }
  async function remove(id: string) {
    if (!window.confirm('Delete this product?')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) setError(error.message); else router.refresh();
  }
  return <div className="space-y-10">
    {vendor.status === 'approved' && <div className="dash-card flex flex-wrap items-center justify-between gap-3">
      <p>Your shop is <strong>{vendor.is_open ? 'open' : 'closed'}</strong> for new orders.</p>
      <button className="btn-quiet" onClick={toggleOpen}>{vendor.is_open ? 'Close shop' : 'Open shop'}</button></div>}
    {error && <p className="note-error" role="alert">{error}</p>}
    {msg && <p className="dash-card">{msg}</p>}
    <section id="add-product"><h2 className="dash-h2">Add a product</h2>
      <form onSubmit={addProduct} className="dash-card mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><label>Product name</label><input name="name" required placeholder="e.g. 21 Red Roses Bouquet" /></div>
        <div><label>Category</label><select name="category">{CATEGORIES.map((c) =>
          <option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
        <div><label>Selling price (₹)</label><input name="price" type="number" min={0} required /></div>
        <div><label>MRP / discount price base (₹)</label><input name="mrp" type="number" min={0} /></div>
        <div><label>Stock</label><input name="stock" type="number" min={0} required defaultValue={10} /></div>
        <div><label>Size</label><input name="size" placeholder="Standard / Large" /></div>
        <div><label>Colour</label><input name="colour" placeholder="Red" /></div>
        <div className="sm:col-span-2"><label>Product images (up to 5)</label>
          <input name="photo" type="file" accept="image/*" multiple /></div>
        <div className="sm:col-span-2"><label>Description</label><textarea name="description" rows={2} /></div>
        <label className="check"><input type="checkbox" name="same_day" defaultChecked /> Same-day delivery available</label>
        <label className="check"><input type="checkbox" name="is_active" defaultChecked /> Active (visible after approval)</label>
        <div className="sm:col-span-2"><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Submit product for approval'}</button></div>
      </form></section>
    <section id="products"><h2 className="dash-h2">Your products ({products.length})</h2>
      {products.length === 0 ? <p className="empty mt-3">No products yet. Add your first one above.</p> :
      <div className="mt-4 grid gap-4 sm:grid-cols-2">{products.map((p) => {
        const off = p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0;
        return <article key={p.id} className="dash-card product-manage">
          {p.photo_url && /* eslint-disable-next-line @next/next/no-img-element */
            <img src={p.photo_url} alt={p.name} />}
          <div className="min-w-0 flex-1">
            <strong>{p.name}</strong>
            <p className="text-sm text-ink/70">{p.category} · {inr(p.price)}{p.mrp ? ` (MRP ${inr(p.mrp)}${off ? `, ${off}% off` : ''})` : ''} · {p.stock} in stock</p>
            <p className="text-sm">{p.is_active ? 'Active' : 'Inactive'} · Approval: {p.approval_status ?? 'approved (legacy)'}
              {p.same_day ? ' · Same-day' : ''}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button className="btn-quiet" onClick={() => patch(p.id, { is_active: !p.is_active })}>{p.is_active ? 'Deactivate' : 'Activate'}</button>
              <button className="btn-quiet" onClick={() => { const v = prompt('New stock', String(p.stock));
                if (v !== null && Number(v) >= 0) patch(p.id, { stock: Number(v) }); }}>Stock</button>
              <button className="btn-quiet" onClick={() => { const v = prompt('New price ₹', String(p.price));
                if (v !== null && Number(v) >= 0) patch(p.id, { price: Number(v) }); }}>Price</button>
              <button className="btn-quiet" onClick={() => remove(p.id)}>Delete</button>
            </div></div></article>; })}
      </div>}
    </section></div>;
}
