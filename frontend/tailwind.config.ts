import type { Config } from 'tailwindcss';
import typography from '@tailwindcss/typography';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B1E3D',
          mid: '#12284F',
          light: '#1A3A6B',
        },
        sky: {
          DEFAULT: '#4BA3E3',
          light: '#87C8F5',
          pale: '#C8E8FA',
        },
        cream: {
          DEFAULT: '#F5F0E8',
          mid: '#EDE7D9',
          dark: '#D9CFBE',
        },
        black: '#08121F',
        gold: '#E8C97A',
      },
      fontFamily: {
        sora: ['Sora', 'sans-serif'],
        dm: ['DM Sans', 'sans-serif'],
      },
      backgroundColor: {
        DEFAULT: '#F5F0E8',
      },
    },
  },
  plugins: [typography],
};

export default config;
