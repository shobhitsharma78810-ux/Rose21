import Link from 'next/link';
import type { Vendor } from '@/lib/types';
import { DELIVERY_LABEL } from '@/lib/types';

export default function VendorCard({ vendor }: { vendor: Vendor }) {
  return (
    <Link href={`/vendors/${vendor.id}`} className="group block border border-blush hover:border-bloom" style={{ borderRadius: 4 }}>
      <div className="aspect-[4/3] bg-petal">
        {vendor.photo_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vendor.photo_url} alt={vendor.shop_name} className="h-full w-full object-cover" />
        )}
      </div>
      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-lg font-semibold leading-tight">{vendor.shop_name}</h3>
          <span className={`shrink-0 text-xs font-medium ${vendor.is_open ? 'text-stem' : 'text-ink/50'}`}>
            {vendor.is_open ? 'Open now' : 'Closed'}
          </span>
        </div>
        <p className="mt-1 text-sm text-ink/70">{vendor.city}</p>
        <p className="mt-1 text-sm text-ink/70">{DELIVERY_LABEL[vendor.delivery_mode]}</p>
      </div>
    </Link>
  );
}
