/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        carvao: '#121212',
        lousa: '#1C1A17',
        verde: { DEFAULT: '#0E5A36', claro: '#167A4B' },
        ambar: { DEFAULT: '#F5B700', escuro: '#E08E00' },
        vermelho: '#D92B2B',
        terracota: '#A64B2A',
        giz: '#F8F6F0',
        papel: '#EFE7D6',
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'Oswald', 'Impact', 'sans-serif'],
        marker: ['"Permanent Marker"', 'cursive'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        spin: { to: { transform: 'rotate(360deg)' } },
        pulseRing: {
          '0%': { boxShadow: '0 0 0 0 rgba(245,183,0,.65)' },
          '70%': { boxShadow: '0 0 0 18px rgba(245,183,0,0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(245,183,0,0)' },
        },
        marquee: { to: { transform: 'translateX(-50%)' } },
      },
      animation: {
        'spin-slow': 'spin 1.8s linear infinite',
        'pulse-ring': 'pulseRing 2s infinite',
        marquee: 'marquee 28s linear infinite',
      },
    },
  },
  plugins: [],
};
