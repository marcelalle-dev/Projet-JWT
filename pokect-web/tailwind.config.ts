import type { Config } from 'tailwindcss';
import daisyui from 'daisyui';

type DaisyUiConfig = {
  themes: string[];
  darkMode: string;
};

const config: Config & { daisyui?: DaisyUiConfig } = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: ['light', 'dark'],
    darkMode: 'class',
  },
};

export default config;
