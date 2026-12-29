'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { uploadImage } from '@/lib/upload';

export default function RegisterVendor() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) return router.replace('/login?next=/vendor/register');
      setUserId(data.user.id);
      const { data: existing } = await supabase.from('vendors').select('id').eq('owner_id', data.user.id).maybeSingle();
      if (existing) router.replace('/vendor/dashboard');
    });
  }, [router]);

  function useMyLocation() {
    navigator.geolocation.getCurrentPosition(
      (p) => setCoords({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => setError('Could not read your location. Allow location access, or skip this step.')
    );
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId) return;
    setBusy(true); setError('');
    const f = new FormData(e.currentTarget);
    try {
      const photo = f.get('photo') as File;
      const photo_url = photo && photo.size > 0 ? await uploadImage(photo, userId) : null;
      const supabase = createClient();
      const { error } = await supabase.from('vendors').insert({
        owner_id: userId,
        shop_name: String(f.get('shop_name')),
        owner_name: String(f.get('owner_name')),
        phone: String(f.get('phone')),
        address: String(f.get('address')),
        city: String(f.get('city')),
        lat: coords?.lat ?? null,
        lng: coords?.lng ?? null,
        photo_url,
        delivery_mode: String(f.get('delivery_mode')),
        delivery_fee: Number(f.get('delivery_fee') || 0),
      });
      if (error) throw error;
      router.push('/vendor/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message ?? 'Something went wrong. Try again.');
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl py-10">
      <h1 className="text-3xl font-semibold">Register your rose shop</h1>
      <p className="mt-2 text-ink/70">We review every shop before it goes live. You can add products while you wait.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        <div><label htmlFor="shop_name">Shop name</label><input id="shop_name" name="shop_name" required /></div>
        <div><label htmlFor="owner_name">Owner name</label><input id="owner_name" name="owner_name" required /></div>
        <div><label htmlFor="phone">Phone number</label><input id="phone" name="phone" type="tel" inputMode="tel" required pattern="[0-9+ ]{10,15}" /></div>
        <div><label htmlFor="address">Shop address</label><textarea id="address" name="address" rows={2} required /></div>
        <div><label htmlFor="city">City</label><input id="city" name="city" required /></div>

        <div>
          <button type="button" className="btn-quiet" onClick={useMyLocation}>Use my current location</button>
          {coords && <p className="mt-1 text-sm text-stem">Location saved ({coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}).</p>}
        </div>

        <div><label htmlFor="photo">Shop photo</label><input id="photo" name="photo" type="file" accept="image/*" /></div>

        <div>
          <label htmlFor="delivery_mode">Who delivers your orders?</label>
          <select id="delivery_mode" name="delivery_mode" defaultValue="self">
            <option value="self">I deliver myself</option>
            <option value="platform">Rose21 riders deliver</option>
            <option value="both">Either, depending on the order</option>
          </select>
        </div>
        <div><label htmlFor="delivery_fee">Your delivery fee (₹)</label><input id="delivery_fee" name="delivery_fee" type="number" min={0} step="1" defaultValue={0} /></div>

        {error && <p className="note-error" role="alert">{error}</p>}
        <button className="btn w-full" disabled={busy || !userId}>{busy ? 'Submitting…' : 'Submit for approval'}</button>
      </form>
    </div>
  );
}
