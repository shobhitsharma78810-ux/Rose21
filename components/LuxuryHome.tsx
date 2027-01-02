'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { BOUQUETS, OCCASIONS, ADDONS, WHATSAPP, SERVICEABLE_PINCODES, WRAP_STYLES } from '@/lib/catalog';
import { readCart, writeCart, addToCart, type CartItem } from '@/lib/cart';
import type { Vendor } from '@/lib/types';
import CardMessageField, { LetterPreview } from './CardMessageField';

const RoseCanvas = dynamic(() => import('./RoseCanvas'), { ssr: false });

const BANDS = [
  { label: '0–3 km', fee: 49 }, { label: '3–5 km', fee: 69 },
  { label: '5–8 km', fee: 89 }, { label: 'Above 8 km', fee: 0 },
];

export default function LuxuryHome({ vendors, q }: { vendors: Vendor[]; q?: string }) {
  const [occasion, setOccasion] = useState('All');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [open, setOpen] = useState(false);
  const [pin, setPin] = useState('');
  const [band, setBand] = useState(0);
  const [slot, setSlot] = useState('Same-day');
  const [checked, setChecked] = useState<null | boolean>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const [cardMessage, setCardMessage] = useState('');
  const [cardError, setCardError] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [wrapOpen, setWrapOpen] = useState(false);
  const [wrapStyle, setWrapStyle] = useState(WRAP_STYLES[0]);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setCart(readCart());
    sync(); window.addEventListener('rose21-cart', sync);
    return () => window.removeEventListener('rose21-cart', sync);
  }, []);

  useEffect(() => {
    let ctx: { revert: () => void } | undefined;
    (async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsap.registerPlugin(ScrollTrigger);
      ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('.reveal').forEach((el) => {
          gsap.fromTo(el, { y: 44, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%' } });
        });
        if (window.matchMedia('(min-width: 821px) and (prefers-reduced-motion: no-preference)').matches) gsap.to('.hero-copy', { yPercent: -12, opacity: 0.25, ease: 'none',
          scrollTrigger: { trigger: '.lux-hero', start: 'top top', end: 'bottom top', scrub: true } });
      }, root);
    })();
    return () => ctx?.revert();
  }, []);

  const products = useMemo(() => occasion === 'All' ? BOUQUETS : BOUQUETS.filter((b) => b.occasion.includes(occasion)), [occasion]);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const fee = BANDS[band].fee;
  const checkout = () => {
    const missing = cart.find((i) => i.id.startsWith('addon-card') && !i.cardMessage?.trim());
    if (missing) { setCheckoutError('Please write what you want on the personalised message card before checkout.'); return; }
    setCheckoutError('');
    const lines = cart.map((i) => `• ${i.name}${i.meta ? ` (${i.meta})` : ''} x${i.qty}${i.id.startsWith('addon-') ? ' — add-on, price to be confirmed' : ` — ₹${i.price * i.qty}`}${i.cardMessage ? `\n  ✍️ Handwritten card message: "${i.cardMessage}"` : ''}`);
    const msg = `Hello ROSE21! I would like to order:\n${lines.join('\n')}\nDelivery: ${slot}, pincode ${pin || '—'}, est. charge ${fee ? `₹${fee}` : 'custom quotation'}\nTotal (before delivery & add-ons): ₹${total}`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank');
  };
  const tilt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    el.style.transform = `perspective(900px) rotateX(${((e.clientY - r.top) / r.height - 0.5) * -8}deg) rotateY(${((e.clientX - r.left) / r.width - 0.5) * 8}deg) translateY(-6px)`;
  };

  return (
    <div ref={root}>
      {/* HERO */}
      <section className="lux-hero">
        <RoseCanvas />
        <div className="hero-copy">
          <p className="eyebrow">ROSE21 · Every Rose Tells a Story</p>
          <span className="gold-tag">✨ Happy New Year 2027 · Flat 20% OFF* bouquets</span>
          <h1>Make Every<br />Moment <em>Bloom.</em></h1>
          <p className="hero-sub">Beautiful flowers. Meaningful moments. Delivered with love.</p>
          <div className="hero-ctas">
            <a href="#bouquets" className="btn btn-gold magnetic">Explore Flowers</a>
            <a href="#occasions" className="btn btn-ghost magnetic">Order a Surprise</a>
          </div>
          <form className="hero-search" action="/">
            <input name="q" defaultValue={q} placeholder="Search city, area or florist…" aria-label="Search florists" />
            <button type="submit">Search</button>
          </form>
        </div>
        <div className="scroll-hint" aria-hidden="true">Scroll</div>
      </section>

      {/* OCCASIONS */}
      <section id="occasions" className="lux-section reveal">
        <p className="eyebrow dark">Shop by occasion</p>
        <h2>What are we celebrating?</h2>
        <div className="occasion-row">
          {['All', ...OCCASIONS].map((o) => (
            <button key={o} onClick={() => setOccasion(o)} className={`occasion ${occasion === o ? 'active' : ''}`}>{o}</button>
          ))}
        </div>
      </section>

      {/* BOUQUETS */}
      <section id="bouquets" className="lux-section">
        <p className="eyebrow dark reveal">Best-selling bouquets</p>
        <h2 className="reveal">Arranged like art, priced with love</h2>
        <div className="product-grid">
          {products.map((b) => (
            <article key={b.slug} className="product-card reveal" onPointerMove={tilt} onPointerLeave={(e) => (e.currentTarget.style.transform = '')}>
              <Link href={`/products/${b.slug}`} className="product-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.image} alt={b.name} loading="lazy" />
                {b.badge && <span className="badge">{b.badge}</span>}
                {b.mrp && <span className="badge off">{Math.round((1 - b.price / b.mrp) * 100)}% off</span>}
              </Link>
              <div className="product-body">
                <h3><Link href={`/products/${b.slug}`}>{b.name}</Link></h3>
                <p>{b.tagline}</p>
                <p className="meta">{b.stems} · {b.delivery}</p>
                <div className="price-row">
                  <span className="price">₹{b.price}{b.mrp && <s>₹{b.mrp}</s>}</span>
                  <button className="btn btn-small" onClick={() => { addToCart({ id: b.slug, name: b.name, price: b.price }); setOpen(true); }}>Add to cart</button>
                </div>
              </div>
            </article>
          ))}
        </div>
        {products.length === 0 && <p>No bouquets for this occasion yet — try another.</p>}
      </section>

      {/* HOW IT WORKS */}
      <section className="lux-section dark-band reveal">
        <p className="eyebrow">How ROSE21 works</p>
        <h2>From our florist&apos;s hands to their door</h2>
        <ol className="steps">
          {['Choose your flowers', 'Select your delivery location', 'Local florist prepares your bouquet', 'ROSE21 delivers it to your doorstep'].map((s, i) => (
            <li key={s}><span>{String(i + 1).padStart(2, '0')}</span>{s}</li>
          ))}
        </ol>
      </section>

      {/* DELIVERY */}
      <section className="lux-section reveal" id="delivery">
        <p className="eyebrow dark">Delivery experience</p>
        <h2>Check your delivery</h2>
        <div className="delivery-box">
          <div>
            <label>Delivery pincode<input value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '').slice(0, 6)); setChecked(null); }} placeholder="e.g. 202001" inputMode="numeric" /></label>
            <label>Distance from florist
              <select value={band} onChange={(e) => setBand(Number(e.target.value))}>
                {BANDS.map((b, i) => <option key={b.label} value={i}>{b.label}{b.fee ? ` — ₹${b.fee}` : ' — custom quotation'}</option>)}
              </select>
            </label>
            <label>Delivery slot
              <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                <option>Same-day</option><option>Scheduled (choose date at checkout)</option>
              </select>
            </label>
            <button className="btn" onClick={() => setChecked(SERVICEABLE_PINCODES.includes(pin))}>Check availability</button>
          </div>
          <div className="delivery-result" aria-live="polite">
            {checked === null && <p>Enter your pincode to see availability, estimated time and charges. Charges are indicative — final confirmation happens with your florist on WhatsApp.</p>}
            {checked && <><h3>✓ We deliver to {pin}</h3><p>{slot} delivery available · estimated 60–120 minutes for same-day orders placed before 6 pm.</p><p className="price">{fee ? `Delivery charge ₹${fee}` : 'Custom quotation for this distance'}</p></>}
            {checked === false && <><h3>Not in our live zones yet</h3><p>We currently deliver in Aligarh (202001–202002). Message us on WhatsApp — we may still arrange it.</p><a className="btn btn-small" href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">Ask on WhatsApp</a></>}
          </div>
        </div>
      </section>

      {/* FLORISTS */}
      <section className="lux-section" id="florists">
        <p className="eyebrow dark reveal">Local florist marketplace</p>
        <h2 className="reveal">{q ? `Florists matching “${q}”` : 'Verified partner florists'}</h2>
        {vendors.length === 0 ? (
          <div className="empty reveal"><p>{q ? 'No florists match that search.' : 'New florists are joining soon.'}</p>
          {!q && <Link href="/vendor/register" className="btn">Register your shop</Link>}</div>
        ) : (
          <div className="product-grid">
            {vendors.map((v) => (
              <article key={v.id} className="product-card reveal" onPointerMove={tilt} onPointerLeave={(e) => (e.currentTarget.style.transform = '')}>
                <Link href={`/vendors/${v.id}`} className="product-img">
                  {v.photo_url
                    // eslint-disable-next-line @next/next/no-img-element
                    ? <img src={v.photo_url} alt={v.shop_name} loading="lazy" />
                    : <span className="florist-fallback">🌹</span>}
                  <span className="badge">{v.is_open ? 'Open now' : 'Closed'}</span>
                </Link>
                <div className="product-body">
                  <h3><Link href={`/vendors/${v.id}`}>{v.shop_name}</Link></h3>
                  <p>✓ Verified ROSE21 partner · {v.address}, {v.city}</p>
                  <p className="meta">Preparation ~30–45 min · {v.delivery_mode === 'self' ? 'Shop delivers' : v.delivery_mode === 'platform' ? 'ROSE21 rider delivers' : 'Shop or ROSE21 rider'}</p>
                  <Link href={`/vendors/${v.id}`} className="btn btn-small">View bouquets</Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* PERSONALISATION */}
      <section className="lux-section reveal">
        <p className="eyebrow dark">Personalisation</p>
        <h2>Make it unmistakably theirs</h2>
        <div className="addon-grid">
          {ADDONS.map((a) => a.id === 'card' ? (
            <button key={a.id} type="button" aria-expanded={cardOpen} className={`addon ${cardOpen ? 'selected' : ''}`}
              onClick={() => { setCardOpen(!cardOpen); setCardError(''); }}>
              <span>{a.name}</span><small>{cardOpen ? 'Write your message below ↓' : 'Add your handwritten message'}</small>
            </button>
          ) : a.id === 'wrap' ? (
            <button key={a.id} type="button" aria-expanded={wrapOpen} className={`addon ${wrapOpen ? 'selected' : ''}`}
              onClick={() => setWrapOpen(!wrapOpen)}>
              <span>{a.name}</span><small>{wrapOpen ? 'Choose a style below ↓' : 'Choose your wrapping style'}</small>
            </button>
          ) : (
            <button key={a.id} className="addon" onClick={() => { addToCart({ id: `addon-${a.id}`, name: a.name, price: 0, meta: 'Price to be confirmed' }); setOpen(true); }}>
              <span>{a.name}</span><small>Add to cart</small>
            </button>
          ))}
          {wrapOpen && (
            <div className="card-addon-panel">
              <label>Wrapping style
                <select value={wrapStyle} onChange={(e) => setWrapStyle(e.target.value)}>
                  {WRAP_STYLES.map((st) => <option key={st}>{st}</option>)}
                </select>
              </label>
              <p className="fine">Add-on price will be confirmed with you before payment.</p>
              <button type="button" className="btn btn-gold w-full" onClick={() => {
                addToCart({ id: 'addon-wrap', name: 'Custom luxury wrapping', price: 0, meta: wrapStyle });
                setWrapOpen(false); setOpen(true);
              }}>Add {wrapStyle} wrapping to cart</button>
            </div>
          )}
          {cardOpen && (
            <div className="card-addon-panel">
              <CardMessageField id="home-card-message" value={cardMessage} error={cardError}
                onChange={(v) => { setCardMessage(v); if (v.trim()) setCardError(''); }} />
              <button type="button" className="btn btn-gold w-full" onClick={() => {
                const text = cardMessage.trim();
                if (!text) { setCardError('Please write what you want on this card.'); document.getElementById('home-card-message')?.focus(); return; }
                addToCart({ id: 'addon-card', name: 'Personalised message card', price: 0, meta: 'Price to be confirmed', cardMessage: text });
                setCardMessage(''); setCardOpen(false); setOpen(true);
              }}>Add handwritten card to cart</button>
            </div>
          )}
        </div>
      </section>

      {/* STORY / PROMISE */}
      <section className="lux-section dark-band reveal">
        <p className="eyebrow">The ROSE21 story</p>
        <h2>Luxury flowers, delivered with love</h2>
        <p className="story">ROSE21 began with a simple belief — a rose from a local florist, arranged by hand and delivered the same day, says more than any parcel ever could. We partner with neighbourhood florists, wrap every bouquet like a gift, and treat every order as a moment someone will remember.</p>
        <div className="promise-grid">
          {[['Hand-arranged', 'Every bouquet made fresh by a local florist, never warehoused.'],
            ['Same-day in Aligarh', 'Order before 6 pm and roses reach the same evening.'],
            ['Honest pricing', 'Clear prices, indicative delivery charges, confirmed on WhatsApp.']].map(([t, d]) => (
            <div key={t}><h3>{t}</h3><p>{d}</p></div>
          ))}
        </div>
      </section>

      {/* CART DRAWER + STICKY BAR */}
      {open && (
        <div className="drawer-wrap" role="dialog" aria-label="Shopping cart">
          <button className="drawer-bg" aria-label="Close cart" onClick={() => setOpen(false)} />
          <aside className="drawer">
            <div className="drawer-head"><h2>Your cart</h2><button className="drawer-close" onClick={() => setOpen(false)} aria-label="Close cart">✕</button></div>
            {cart.length === 0 ? <p>Your cart is empty — add a bouquet to begin.</p> : (
              <>
                {cart.map((i) => (
                  <div key={i.id} className="cart-line">
                    <div style={{ flex: 1, minWidth: 0 }}><strong>{i.name}</strong>{i.meta && <small>{i.meta}</small>}<span>{i.id.startsWith('addon-') ? 'Price to be confirmed' : `₹${i.price * i.qty}`}</span>
                      {i.id.startsWith('addon-card') && (i.cardMessage?.trim()
                        ? <LetterPreview text={i.cardMessage} />
                        : <><label htmlFor={`cart-card-${i.id}`}>What do you want written on this card? *</label>
                            <textarea id={`cart-card-${i.id}`} className="cart-card-edit" rows={2} required
                              placeholder="Write your personal message…"
                              onChange={(e) => writeCart(cart.map((x) => x.id === i.id ? { ...x, cardMessage: e.target.value } : x))} /></>)}
                    </div>
                    <div className="qty">
                      <button aria-label={`Decrease quantity of ${i.name}`} onClick={() => writeCart(cart.map((x) => x.id === i.id ? { ...x, qty: x.qty - 1 } : x).filter((x) => x.qty > 0))}>−</button>
                      <span>{i.qty}</span>
                      <button aria-label={`Increase quantity of ${i.name}`} onClick={() => writeCart(cart.map((x) => x.id === i.id ? { ...x, qty: x.qty + 1 } : x))}>+</button>
                    </div>
                  </div>
                ))}
                <p className="cart-total">Subtotal ₹{total} <small>+ delivery {fee ? `₹${fee}` : '(custom quotation)'} · add-on price to be confirmed</small></p>
                {checkoutError && <p className="card-error" role="alert">{checkoutError}</p>}
                <button className="btn btn-gold w-full" onClick={checkout}>Checkout on WhatsApp</button>
                <p className="fine">Secure checkout: order confirmed with the florist on WhatsApp, pay by UPI.</p>
              </>
            )}
          </aside>
        </div>
      )}
      <div className="sticky-bar">
        <a href={`https://wa.me/${WHATSAPP}`} target="_blank" rel="noreferrer">WhatsApp us</a>
        <button onClick={() => setOpen(true)}>Cart{count ? ` (${count}) · ₹${total}` : ''}</button>
      </div>
    </div>
  );
}
