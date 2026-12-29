import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bloom: '#B3123F',   // deep rose red: primary actions
        petal: '#FBE3E8',   // pale pink: surfaces
        blush: '#F4B6C4',   // mid pink: borders, accents
        stem: '#2F5D3A',    // leaf green: success / open
        ink: '#2A1218',     // text
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
export default config;
