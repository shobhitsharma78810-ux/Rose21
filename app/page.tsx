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
      <section className="py-10 sm:py-16">
        <h1 className="max-w-2xl text-4xl font-semibold leading-[1.1] sm:text-6xl">
          Fresh roses, from the shop down the road.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-ink/75">
          Pick a local rose seller, choose your flowers, and get them delivered today.
        </p>
        <form className="mt-6 flex max-w-xl gap-2" action="/">
          <input name="q" defaultValue={q} placeholder="Search by city, area or shop name" aria-label="Search shops" />
          <button className="btn" type="submit">Search</button>
        </form>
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
