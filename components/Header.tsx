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
    <header className="sticky top-0 z-20 border-b border-blush bg-white/85 shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="font-display text-2xl font-semibold text-bloom">🌹 Rose21 <span className="ml-1 rounded-full bg-gradient-to-r from-yellow-200 to-amber-400 px-2 py-0.5 align-middle text-[11px] font-bold text-amber-900">Happy New Year</span></Link>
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
