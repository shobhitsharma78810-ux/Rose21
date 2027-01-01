import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { CATEGORIES, DELIVERY_LABEL, inr, type Product, type Vendor } from '@/lib/types';
import ShopOrder from '@/components/ShopOrder';

export const dynamic = 'force-dynamic';

export default async function VendorPage({
  params, searchParams,
}: { params: Promise<{ id: string }>; searchParams: Promise<{ cat?: string }> }) {
  const { id } = await params;
  const { cat } = await searchParams;
  const supabase = await createClient();

  const { data: vendor } = await supabase.from('vendors').select('*').eq('id', id).eq('status', 'approved').maybeSingle();
  if (!vendor) notFound();
  const v = vendor as Vendor;

  let q = supabase.from('products').select('*').eq('vendor_id', id).eq('is_active', true).gt('stock', 0).order('created_at', { ascending: false });
  if (cat) q = q.eq('category', cat);
  const { data } = await q;
  const products = ((data ?? []) as Product[]).filter(p=>!p.approval_status||p.approval_status==='approved');

  return (
    <div className="py-8">
      <h1 className="text-3xl font-semibold sm:text-4xl">{v.shop_name}</h1>
      <p className="mt-1 text-ink/70">{v.address}, {v.city}</p>
      <p className="mt-1 text-sm text-ink/70">{DELIVERY_LABEL[v.delivery_mode]}{v.delivery_fee > 0 && ` · delivery ₹${v.delivery_fee}`}</p>
      {!v.is_open && <p className="mt-3 border-l-4 border-bloom bg-petal px-3 py-2 text-sm">This shop is closed right now. Check back later.</p>}

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Product categories">
        <a href={`/vendors/${id}`} className={`btn-quiet ${!cat ? 'bg-petal' : ''}`}>All</a>
        {CATEGORIES.map((c) => (
          <a key={c.value} href={`/vendors/${id}?cat=${c.value}`} className={`btn-quiet ${cat === c.value ? 'bg-petal' : ''}`}>{c.label}</a>
        ))}
      </nav>

      {products.length === 0 ? (
        <p className="mt-8 text-ink/70">{cat ? 'No products in this category.' : 'This shop has not added products yet.'}</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {products.map((p) => (
            <li key={p.id} className="border border-blush" style={{ borderRadius: 4 }}>
              <div className="aspect-square bg-petal">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.photo_url && <img src={p.photo_url} alt={p.name} className="h-full w-full object-cover" />}
              </div>
              <div className="p-3">
                <p className="font-medium leading-tight">{p.name}</p>
                <p className="mt-1 font-semibold text-bloom">{inr(p.price)}{p.mrp&&p.mrp>p.price?` `:""}{p.mrp&&p.mrp>p.price&&<s className="text-sm text-ink/50">{inr(p.mrp)}</s>}</p>{p.same_day&&<p className="text-xs">Same-day delivery</p>}<ShopOrder vendor={v} product={p}/>
                {p.stock <= 5 && <p className="text-xs text-ink/60">Only {p.stock} left</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
