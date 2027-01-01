import { createClient } from '@/lib/supabase/server';
import LuxuryHome from '@/components/LuxuryHome';
import type { Vendor } from '@/lib/types';
export const dynamic = 'force-dynamic';
export default async function Home({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from('vendors').select('*').eq('status', 'approved').order('is_open', { ascending: false });
  if (q) { const term = q.replace(/[%,()]/g, ' ').trim(); query = query.or(`shop_name.ilike.%${term}%,city.ilike.%${term}%,address.ilike.%${term}%`); }
  const { data } = await query;
  return <LuxuryHome vendors={(data ?? []) as Vendor[]} q={q} />;
}
