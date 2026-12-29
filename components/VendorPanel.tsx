'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { uploadImage } from '@/lib/upload';
import { CATEGORIES, type Product, type Vendor } from '@/lib/types';

export default function VendorPanel({ vendor, products }: { vendor: Vendor; products: Product[] }) {
  const router = useRouter();
  const supabase = createClient();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function toggleOpen() {
    const { error } = await supabase.from('vendors').update({ is_open: !vendor.is_open }).eq('id', vendor.id);
    if (error) setError(error.message); else router.refresh();
  }

  async function addProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setBusy(true); setError('');
    const f = new FormData(form);
    try {
      const photo = f.get('photo') as File;
      const photo_url = photo && photo.size > 0 ? await uploadImage(photo, vendor.owner_id) : null;
      const { error } = await supabase.from('products').insert({
        vendor_id: vendor.id,
        name: String(f.get('name')),
        description: String(f.get('description') || '') || null,
        price: Number(f.get('price')),
        stock: Number(f.get('stock')),
        category: String(f.get('category')),
        photo_url,
      });
      if (error) throw error;
      form.reset();
      router.refresh();
    } catch (err: any) {
      setError(err.message ?? 'Could not save the product.');
    }
    setBusy(false);
  }

  async function patch(id: string, values: Partial<Product>) {
    const { error } = await supabase.from('products').update(values).eq('id', id);
    if (error) setError(error.message); else router.refresh();
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) setError(error.message); else router.refresh();
  }

  return (
    <div className="space-y-10">
      {vendor.status === 'approved' && (
        <div className="flex items-center justify-between gap-3 border border-blush p-3" style={{ borderRadius: 4 }}>
          <p className="text-sm">Your shop is <strong>{vendor.is_open ? 'open' : 'closed'}</strong> for new orders.</p>
          <button className="btn-quiet" onClick={toggleOpen}>{vendor.is_open ? 'Close shop' : 'Open shop'}</button>
        </div>
      )}

      {error && <p className="note-error" role="alert">{error}</p>}

      <section>
        <h2 className="text-2xl font-semibold">Add a product</h2>
        <form onSubmit={addProduct} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label htmlFor="name">Product name</label><input id="name" name="name" required placeholder="e.g. 12 red roses bouquet" /></div>
          <div><label htmlFor="category">Category</label>
            <select id="category" name="category">{CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
          <div><label htmlFor="price">Price (₹)</label><input id="price" name="price" type="number" min={0} step="1" required /></div>
          <div><label htmlFor="stock">Stock</label><input id="stock" name="stock" type="number" min={0} step="1" required defaultValue={10} /></div>
          <div><label htmlFor="photo">Photo</label><input id="photo" name="photo" type="file" accept="image/*" /></div>
          <div className="sm:col-span-2"><label htmlFor="description">Description (optional)</label><textarea id="description" name="description" rows={2} /></div>
          <div className="sm:col-span-2"><button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Add product'}</button></div>
        </form>
      </section>

      <section>
        <h2 className="text-2xl font-semibold">Your products ({products.length})</h2>
        {products.length === 0 ? (
          <p className="mt-3 text-ink/70">No products yet. Add your first one above.</p>
        ) : (
          <ul className="mt-4 divide-y divide-blush border-y border-blush">
            {products.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 py-3">
                <div className="h-16 w-16 shrink-0 bg-petal" style={{ borderRadius: 4 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.photo_url && <img src={p.photo_url} alt="" className="h-full w-full object-cover" style={{ borderRadius: 4 }} />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{p.name} {!p.is_active && <span className="text-sm font-normal text-ink/50">(hidden)</span>}</p>
                  <p className="text-sm text-ink/70">₹{p.price} · {p.stock} in stock</p>
                </div>
                <div className="flex gap-2">
                  <button className="btn-quiet" onClick={() => patch(p.id, { is_active: !p.is_active })}>{p.is_active ? 'Hide' : 'Show'}</button>
                  <button className="btn-quiet" onClick={() => {
                    const v = window.prompt('New stock count', String(p.stock));
                    if (v !== null && !Number.isNaN(Number(v)) && Number(v) >= 0) patch(p.id, { stock: Number(v) });
                  }}>Edit stock</button>
                  <button className="btn-quiet" onClick={() => remove(p.id)}>Delete</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
