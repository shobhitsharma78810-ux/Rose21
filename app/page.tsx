import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';
import VendorCard from '@/components/VendorCard';
import type { Vendor } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const supabase = await createClient();

  let query = supabase.from('vendors').select('*').eq('status', 'approved').order('is_open', { ascending: false });
  if (q) {
    const term = q.replace(/[%,()]/g, ' ').trim();
    query = query.or(`shop_name.ilike.%${term}%,city.ilike.%${term}%,address.ilike.%${term}%`);
  }
  const { data } = await query;
  const vendors = (data ?? []) as Vendor[];

  return (
    <>
      <section className="premium-hero my-6 px-6 py-12 sm:px-10 sm:py-16">
        <span className="petal" style={{left:'8%',top:-20,animationDelay:'0s'}} />
        <span className="petal" style={{left:'38%',top:-20,animationDelay:'2.5s',width:18,height:24}} />
        <span className="petal" style={{left:'72%',top:-20,animationDelay:'1.2s'}} />
        <span className="petal" style={{left:'90%',top:-20,animationDelay:'4s',width:16,height:22}} />
        <div className="relative grid items-center gap-8 sm:grid-cols-[1.35fr_.65fr]">
          <div>
            <span className="gold-tag">✨ Happy New Year 2027 ✨</span>
            <h1 className="mt-5 max-w-2xl text-4xl font-semibold leading-[1.05] sm:text-6xl">Fresh roses, from the shop down the road.</h1>
            <p className="mt-4 max-w-xl text-lg text-white/85">Naye saal ki nayi shuruaat — pick a local rose seller, choose your flowers, and get them delivered today.</p>
            <div className="offer-card mt-6 max-w-xl">
              <p className="text-sm font-bold uppercase tracking-widest text-yellow-200">🎉 New Year Offer</p>
              <p className="mt-1 text-2xl font-bold">Flat 20% OFF* on New Year bouquets</p>
              <p className="text-sm text-white/75">*Offer shop par confirm karein. Limited period New Year special.</p>
            </div>
            <form className="mt-6 flex max-w-xl gap-2" action="/">
              <input name="q" defaultValue={q} placeholder="Search by city, area or shop name" aria-label="Search shops" />
              <button className="btn shrink-0" type="submit">Search</button>
            </form>
          </div>
          <div className="hidden text-center sm:block" aria-hidden="true"><div className="rose-3d">🌹</div><p className="mt-2 font-display text-xl text-pink-100">MyRose</p></div>
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">{q ? `Shops matching “${q}”` : 'Rose shops near you'}</h2>
        {vendors.length === 0 ? (
          <div className="border border-dashed border-blush bg-petal/50 p-6" style={{ borderRadius: 4 }}>
            <p className="font-medium">{q ? 'No shops match that search.' : 'No shops are live yet.'}</p>
            <p className="mt-1 text-ink/70">
              {q ? 'Try a different city or clear the search.' : 'Run a rose shop? Register it and start selling.'}
            </p>
            {!q && <Link href="/vendor/register" className="btn mt-4">Register your shop</Link>}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.map((v) => <VendorCard key={v.id} vendor={v} />)}
          </div>
        )}
      </section>
    </>
  );
}
