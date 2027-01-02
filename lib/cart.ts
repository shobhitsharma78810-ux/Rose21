export type CartItem = { id: string; name: string; price: number; qty: number; meta?: string; cardMessage?: string };
const KEY = 'rose21-cart';
export function readCart(): CartItem[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch { return []; }
}
export function writeCart(items: CartItem[]) {
  localStorage.setItem(KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent('rose21-cart'));
}
export function addToCart(item: Omit<CartItem, 'qty'>) {
  const items = readCart();
  const found = items.find((i) => i.id === item.id && (i.cardMessage || '') === (item.cardMessage || ''));
  if (found) found.qty += 1; else items.push({ ...item, qty: 1 });
  writeCart(items);
}
