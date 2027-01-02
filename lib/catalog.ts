export type Bouquet = {
  slug: string; name: string; tagline: string; price: number; mrp?: number;
  image: string; occasion: string[]; stems: string; delivery: string; badge?: string;
};
const img = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;
export const BOUQUETS: Bouquet[] = [
  { slug:'crimson-royale', name:'Crimson Royale', tagline:'21 velvet-red roses, hand-tied in burgundy silk', price:999, mrp:1299, image:img('photo-1518895949257-7621c3c786d7'), occasion:['Love & Romance','Anniversary'], stems:'21 roses', delivery:'Same-day in Aligarh', badge:'Bestseller' },
  { slug:'ivory-whisper', name:'Ivory Whisper', tagline:'Ivory roses with soft champagne wrapping', price:849, mrp:1049, image:img('photo-1494972308805-463bc619d34e'), occasion:['Congratulations','Birthday'], stems:'15 roses', delivery:'Same-day in Aligarh' },
  { slug:'blush-poetry', name:'Blush Poetry', tagline:'Blush-pink roses for a gentle, heartfelt note', price:749, image:img('photo-1526047932273-341f2a7631f9'), occasion:['Apology','Birthday'], stems:'12 roses', delivery:'Same-day in Aligarh', badge:'New' },
  { slug:'golden-hour', name:'Golden Hour', tagline:'Warm seasonal blooms in a champagne-gold wrap', price:1099, mrp:1399, image:img('photo-1490750967868-88aa4486c946'), occasion:['Congratulations','Surprise Gifts'], stems:'18 stems', delivery:'Same-day in Aligarh' },
  { slug:'midnight-rose', name:'Midnight Rose', tagline:'Deep burgundy roses, cinematic and rare', price:1199, image:img('photo-1457089328109-e5d9bd499191'), occasion:['Love & Romance','Surprise Gifts'], stems:'21 roses', delivery:'Scheduled delivery', badge:'Signature' },
  { slug:'garden-muse', name:'Garden Muse', tagline:'A garden-fresh medley, arranged like art', price:899, mrp:1099, image:img('photo-1520763185298-1b434c919102'), occasion:['Birthday','Congratulations'], stems:'16 stems', delivery:'Same-day in Aligarh' },
  { slug:'petal-letter', name:'Petal Letter', tagline:'Soft petals with a handwritten message card', price:649, image:img('photo-1508610048659-a06b669e3321'), occasion:['Apology','Love & Romance'], stems:'10 roses', delivery:'Same-day in Aligarh' },
  { slug:'rose21-grand', name:'ROSE21 Grand', tagline:'Our grandest arrangement — 50 roses, pure theatre', price:2499, mrp:2999, image:img('photo-1561181286-d3fee7d55364'), occasion:['Anniversary','Surprise Gifts'], stems:'50 roses', delivery:'Scheduled delivery', badge:'Grand' },
];
export const OCCASIONS = ['Birthday','Anniversary','Love & Romance','Apology','Congratulations','Surprise Gifts'];
export const ADDONS = [
  { id:'card', name:'Personalised message card' },
  { id:'letter', name:'Handwritten letter' },
  { id:'chocolates', name:'Chocolates' },
  { id:'teddy', name:'Teddy bear' },
  { id:'wrap', name:'Custom luxury wrapping' },
];
export const WRAP_STYLES = ['Burgundy Silk','Champagne Gold','Ivory Pearl','Blush Pink'];
export const WHATSAPP = '917819037692';
export const SERVICEABLE_PINCODES = ['202001','202002'];
