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
    <header className="lux-header">
      <div className="lux-header-in">
        <Link href="/" className="brand">ROSE<span>21</span><small>Every Rose Tells a Story</small></Link>
        <nav className="lux-nav">
          <Link href="/#bouquets" className="nav-link">Bouquets</Link>
          <Link href="/#occasions" className="nav-link">Occasions</Link>
          <Link href="/#florists" className="nav-link">Florists</Link>
          {isAdmin && <Link href="/admin" className="btn-quiet">Admin</Link>}
          {user && hasShop && <Link href="/vendor/dashboard" className="btn-quiet">Seller Hub</Link>}
          {!user && <Link href="/vendor/register" className="btn-quiet">Seller Hub</Link>}
          {user && !hasShop && <Link href="/vendor/register" className="btn-quiet">Seller Hub</Link>}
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
