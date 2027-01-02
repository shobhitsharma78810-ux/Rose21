'use client';
import { useRef, useState } from 'react';
import Link from 'next/link';
import type { Bouquet } from '@/lib/catalog';
import { WHATSAPP } from '@/lib/catalog';
import { addToCart } from '@/lib/cart';

const SIZES = [{ label: 'Classic', mult: 1 }, { label: 'Grand (+50%)', mult: 1.5 }, { label: 'Petite (−25%)', mult: 0.75 }];
const COLOURS = ['Crimson red', 'Blush pink', 'Ivory white', 'Burgundy'];

export default function ProductDetail({ b }: { b: Bouquet }) {
  const [size, setSize] = useState(0);
  const [colour, setColour] = useState(COLOURS[0]);
  const [message, setMessage] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('Same-day evening');
  const [added, setAdded] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);
  const price = Math.round(b.price * SIZES[size].mult);
  const meta = `${SIZES[size].label}, ${colour}${date ? `, ${date}` : ''}, ${time}${message ? `, card: “${message}”` : ''}`;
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
          <label>Personal message<textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={2} placeholder="Write it from the heart…" /></label>
          <div className="two-col">
            <label>Delivery date<input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
            <label>Time<select value={time} onChange={(e) => setTime(e.target.value)}><option>Same-day evening</option><option>Morning 9–12</option><option>Afternoon 12–4</option><option>Evening 4–8</option></select></label>
          </div>
          <div className="hero-ctas">
            <button className="btn btn-gold" onClick={() => { addToCart({ id: `${b.slug}-${size}-${colour}`, name: b.name, price, meta }); setAdded(true); }}>Add to cart</button>
            <a className="btn" target="_blank" rel="noreferrer" href={`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(`Hello ROSE21! I want ${b.name} (${meta}) — ₹${price}`)}`}>Order on WhatsApp</a>
          </div>
          {added && <p className="fine">✓ Added — open the cart on the home page to checkout, or order directly on WhatsApp.</p>}
          <p className="fine">Secure checkout on WhatsApp · pay by UPI after florist confirmation · delivery charge confirmed by distance.</p>
        </div>
      </div>
    </div>
  );
}
