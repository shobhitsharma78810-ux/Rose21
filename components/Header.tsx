import Link from 'next/link';
import { createClient } from '@/lib/supabase/server';

export default async function Header() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  let isAdmin = false;
  let hasShop = false;

  if (user) {
    const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single();
    isAdmin = profile?.role === 'admin';
    const { data: shop } = await supabase.from('vendors').select('id').eq('owner_id', user.id).maybeSingle();
    hasShop = !!shop;
  }

  return (
    <header className="border-b border-blush">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="font-display text-2xl font-semibold text-bloom">Rose21</Link>
        <nav className="flex flex-wrap items-center gap-2 text-sm">
          {isAdmin && <Link href="/admin" className="btn-quiet">Admin</Link>}
          {user && hasShop && <Link href="/vendor/dashboard" className="btn-quiet">My shop</Link>}
          {user && !hasShop && <Link href="/vendor/register" className="btn-quiet">Sell roses</Link>}
          {user ? (
            <form action="/auth/signout" method="post">
              <button className="btn-quiet" type="submit">Sign out</button>
            </form>
          ) : (
            <Link href="/login" className="btn">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
