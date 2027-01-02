'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import type { Bouquet } from '@/lib/catalog';
import { WHATSAPP } from '@/lib/catalog';
import { addToCart } from '@/lib/cart';
import CardMessageField from './CardMessageField';
import AddonPicker, { selectedAddons, WRAP_STYLES } from './AddonPicker';

const SIZES = [{ label: 'Classic', mult: 1 }, { label: 'Grand (+50%)', mult: 1.5 }, { label: 'Petite (−25%)', mult: 0.75 }];
const COLOURS = ['Crimson red', 'Blush pink', 'Ivory white', 'Burgundy'];

export default function ProductDetail({ b }: { b: Bouquet }) {
  const [size, setSize] = useState(0);
  const [colour, setColour] = useState(COLOURS[0]);
  const [message, setMessage] = useState('');
  const [wantCard, setWantCard] = useState(false);
  const [cardError, setCardError] = useState('');
  const [picked, setPicked] = useState<Record<string, boolean>>({});
  const [wrapStyle, setWrapStyle] = useState(WRAP_STYLES[0]);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('Same-day evening');
  const [added, setAdded] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);
  const price = Math.round(b.price * SIZES[size].mult);
  const meta = `${SIZES[size].label}, ${colour}${date ? `, ${date}` : ''}, ${time}`;
  const addons = selectedAddons(picked, wrapStyle);
  const validCard = () => {
    if (wantCard && !message.trim()) {
      setCardError('Please write what you want on this card.');
      document.getElementById('product-card-message')?.focus();
      return false;
    }
    setCardError(''); return true;
  };
  const rotate = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    const el = imgRef.current; if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.transform = `perspective(1000px) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 22}deg) rotateX(${((e.clientY - r.top) / r.height - 0.5) * -14}deg) scale(1.03)`;
  };
  return (
    <div className="product-detail">
      <Link href="/#bouquets" className="back">← All bouquets</Link>
      <div className="detail-grid">
        <div className="detail-img" ref={imgRef} onPointerMove={rotate} onPointerLeave={() => { if (imgRef.current) imgRef.current.style.transform = ''; }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={b.image} alt={b.name} />
          <span className="badge">Move to view · 360° feel</span>
        </div>
        <div>
          <p className="eyebrow dark">{b.occasion.join(' · ')}</p>
          <h1>{b.name}</h1>
          <p className="hero-sub dark">{b.tagline}</p>
          <p className="meta">{b.stems} · {b.delivery}</p>
          <p className="price big">₹{price}{b.mrp && size === 0 && <s>₹{b.mrp}</s>}</p>
          <label>Bouquet size<select value={size} onChange={(e) => setSize(Number(e.target.value))}>{SIZES.map((s, i) => <option key={s.label} value={i}>{s.label} — ₹{Math.round(b.price * s.mult)}</option>)}</select></label>
          <label>Rose colour<select value={colour} onChange={(e) => setColour(e.target.value)}>{COLOURS.map((c) => <option key={c}>{c}</option>)}</select></label>
          <label className="check-row"><input type="checkbox" checked={wantCard}
            onChange={(e) => { setWantCard(e.target.checked); setCardError(''); }} />
            Add Personalised message card</label>
          {wantCard && <CardMessageField id="product-card-message" value={message} error={cardError}
            onChange={(v) => { setMessage(v); if (v.trim()) setCardError(''); }} />}
          <AddonPicker idPrefix="product-addon" picked={picked} setPicked={setPicked}
            wrapStyle={wrapStyle} setWrapStyle={setWrapStyle} />
          <div className="two-col">
            <label>Delivery date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>Time<select value={time} onChange={(e) => setTime(e.target.value)}><option>Same-day evening</option><option>Morning 9–12</option><option>Afternoon 12–4</option><option>Evening 4–8</option></select></label>
          </div>
          <div className="hero-ctas">
            <button className="btn btn-gold" onClick={() => {
              if (!validCard()) return;
              addToCart({ id: `${b.slug}-${size}-${colour}`, name: b.name, price, meta });
              if (wantCard) addToCart({ id: 'addon-card', name: 'Personalised message card', price: 0, meta: 'Price to be confirmed', cardMessage: message.trim() });
              addons.forEach((a) => addToCart({ ...a, price: 0 }));
              setAdded(true);
            }}>Add to cart</button>
            <button type="button" className="btn" onClick={() => {
              if (!validCard()) return;
              const text = `Hello ROSE21! I want ${b.name} (${meta}) — ₹${price}` +
                (wantCard ? `\n• Personalised message card — add-on, price to be confirmed\n  ✍️ Handwritten card message: "${message.trim()}"` : '') +
                addons.map((a) => `\n• ${a.name}${a.meta ? ` (${a.meta})` : ''} — add-on, price to be confirmed`).join('');
              window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`, '_blank');
            }}>Order on WhatsApp</button>
          </div>
          {added && <p className="fine">✓ Added — open the cart on the home page to checkout, or order directly on WhatsApp.</p>}
          <p className="fine">Secure checkout on WhatsApp · pay by UPI after florist confirmation · delivery charge confirmed by distance.</p>
        </div>
      </div>
    </div>
  );
}
