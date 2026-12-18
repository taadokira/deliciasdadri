import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'brand-yellow': '#FFF200',
        'brand-dark': '#2B1B0E',
        'brand-cream': '#FFFDF0',
        'brand-green': '#28A745',
        'brand-text': '#1A140F',
        'card-border': '#E8E0B5',
      },
      fontFamily: {
        display: ['Poppins', 'sans-serif'],
        serif: ['Playfair Display', 'serif'],
      },
      boxShadow: {
        'card': '0 4px 20px rgba(43, 27, 14, 0.08)',
        'card-hover': '0 8px 30px rgba(43, 27, 14, 0.12)',
        'floating': '0 10px 40px rgba(43, 27, 14, 0.15)',
      },
      zIndex: {
        '60': '60',
      },
    },
  },
  plugins: [],
}
export default config