/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#0d5c2f',
          darkGreen: '#08401f',
          lightGreen: '#15803d',
          softGreen: '#e8f5e9',
          badge: '#107c41',
        },
        neon: {
          lime: '#ccff00',
          limeHover: '#b8e600',
          limeLight: '#f4ffe0',
          limeText: '#0e1205',
        },
        team: {
          negroBg: '#14171a',
          negroSurface: '#1e2227',
          blancoBg: '#ffffff',
          blancoSurface: '#f8fafc',
          blancoBorder: '#e2e8f0',
          pecheraBg: '#ccff00',
          pecheraText: '#111827',
        },
        surface: {
          app: '#f6f8f5',
          card: '#ffffff',
          subtle: '#f0f3ef',
        }
      },
      fontFamily: {
        brand: ['"Barlow Condensed"', '"Bebas Neue"', 'sans-serif'],
        athletic: ['"Bebas Neue"', '"Barlow Condensed"', 'sans-serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
        numbers: ['"Outfit"', '"Barlow Condensed"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 20px -2px rgba(14, 92, 47, 0.06), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
        float: '0 12px 32px -4px rgba(13, 92, 47, 0.15)',
        lime: '0 4px 14px rgba(204, 255, 0, 0.35)',
      },
      borderRadius: {
        '2xl': '18px',
        '3xl': '24px',
      }
    },
  },
  plugins: [],
}
