import type { Metadata } from 'next';
import { Fraunces, Figtree } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';

const display = Fraunces({ subsets: ['latin'], variable: '--font-display', axes: ['opsz'] });
const body = Figtree({ subsets: ['latin'], variable: '--font-body' });

export const metadata: Metadata = {
  title: 'Rose21: roses from shops near you',
  description: 'Order fresh roses, bouquets and garlands from local rose sellers.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <Header />
        <main className="mx-auto w-full max-w-5xl px-4 pb-20">{children}</main>
      </body>
    </html>
  );
}
