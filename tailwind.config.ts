import type { Config } from 'tailwindcss';
import plugin from 'tailwindcss/plugin';
import { colors, radius } from './styles/tokens';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors,
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        photo: radius.photo,
        card: radius.card,
        petal: radius.petal,
      },
      transitionTimingFunction: {
        calm: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [
    plugin(({ addBase }) => {
      addBase({
        ':root': Object.fromEntries(Object.entries(colors).map(([k, v]) => [`--${k}`, v])),
      });
    }),
  ],
};

export default config;
