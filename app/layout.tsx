import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, Manrope, Caveat } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
const display = Cormorant_Garamond({ subsets: ['latin'], variable: '--font-display', weight: ['500','600','700'] });
const body = Manrope({ subsets: ['latin'], variable: '--font-body' });
const hand = Caveat({ subsets: ['latin'], variable: '--font-hand', weight: ['500','600','700'] });
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#3d0716' };
export const metadata: Metadata = {
  title: 'ROSE21 — Luxury Flowers, Delivered with Love',
  description: 'Every Rose Tells a Story. Luxury bouquets from local florists, delivered same-day in Aligarh.',
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${hand.variable}`}>
      <body>
        <Header />
        <main>{children}</main>
        <footer className="lux-footer">
          <p className="footer-brand">ROSE21</p>
          <p>Every Rose Tells a Story.</p>
          <nav><a href="/#bouquets">Bouquets</a><a href="/#occasions">Occasions</a><a href="/#delivery">Delivery</a><a href="/#florists">Florists</a><a href="/vendor/register">Sell with ROSE21</a></nav>
          <p className="fine">Luxury Flowers, Delivered with Love · Aligarh, India · WhatsApp +91 78190 37692</p>
        </footer>
      </body>
    </html>
  );
}
