import { notFound } from 'next/navigation';
import { BOUQUETS } from '@/lib/catalog';
import ProductDetail from '@/components/ProductDetail';

export function generateStaticParams() { return BOUQUETS.map((b) => ({ slug: b.slug })); }
export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const b = BOUQUETS.find((x) => x.slug === slug);
  if (!b) notFound();
  return <ProductDetail b={b} />;
}
