import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import VendorPanel from '@/components/VendorPanel';
import type { Product, Vendor } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function Dashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=/vendor/dashboard');

  const { data: vendor } = await supabase.from('vendors').select('*').eq('owner_id', user.id).maybeSingle();
  if (!vendor) redirect('/vendor/register');

  const { data: products } = await supabase
    .from('products').select('*').eq('vendor_id', vendor.id).order('created_at', { ascending: false });

  const v = vendor as Vendor;
  const banner = {
    pending: { cls: 'border-bloom', text: 'Waiting for approval. We are reviewing your shop. You can add products now, and customers will see them once you are approved.' },
    rejected: { cls: 'border-bloom', text: 'Your shop was not approved. Call us or update your details and register again.' },
    approved: { cls: 'border-stem', text: 'Your shop is live. Customers can see your products.' },
  }[v.status];

  return (
    <div className="py-8">
      <h1 className="text-3xl font-semibold">{v.shop_name}</h1>
      <p className={`mt-3 border-l-4 bg-petal px-3 py-2 text-sm ${banner.cls}`}>{banner.text}</p>
      <div className="mt-8">
        <VendorPanel vendor={v} products={(products ?? []) as Product[]} />
      </div>
    </div>
  );
}
