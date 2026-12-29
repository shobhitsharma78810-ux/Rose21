import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AdminActions from '@/components/AdminActions';
import { DELIVERY_LABEL, type Vendor } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function Admin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/login?next=/admin');
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
  if (profile?.role !== 'admin') redirect('/');

  const { data } = await supabase.from('vendors').select('*').order('created_at', { ascending: false });
  const vendors = (data ?? []) as Vendor[];
  const groups: { key: Vendor['status']; title: string }[] = [
    { key: 'pending', title: 'Waiting for approval' },
    { key: 'approved', title: 'Live shops' },
    { key: 'rejected', title: 'Rejected' },
  ];

  return (
    <div className="py-8">
      <h1 className="text-3xl font-semibold">Admin: shops</h1>
      {groups.map((g) => {
        const list = vendors.filter((v) => v.status === g.key);
        return (
          <section key={g.key} className="mt-8">
            <h2 className="text-xl font-semibold">{g.title} ({list.length})</h2>
            {list.length === 0 ? (
              <p className="mt-2 text-ink/70">Nothing here.</p>
            ) : (
              <ul className="mt-3 space-y-4">
                {list.map((v) => (
                  <li key={v.id} className="border border-blush p-4" style={{ borderRadius: 4 }}>
                    <p className="text-lg font-semibold">{v.shop_name}</p>
                    <p className="text-sm text-ink/75">{v.owner_name} · {v.phone}</p>
                    <p className="text-sm text-ink/75">{v.address}, {v.city}</p>
                    <p className="text-sm text-ink/75">{DELIVERY_LABEL[v.delivery_mode]}, fee ₹{v.delivery_fee}</p>
                    {v.lat && v.lng && (
                      <a className="text-sm text-bloom underline" target="_blank" rel="noreferrer"
                         href={`https://www.google.com/maps?q=${v.lat},${v.lng}`}>View on map</a>
                    )}
                    <AdminActions id={v.id} status={v.status} commission={v.commission_pct} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        );
      })}
    </div>
  );
}
