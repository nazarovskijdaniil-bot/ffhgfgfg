/** @type {import('tailwindcss').Config} */
export default {
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--color-bg) / <alpha-value>)',
        surface: 'rgb(var(--color-surface) / <alpha-value>)',
        surface2: 'rgb(var(--color-surface2) / <alpha-value>)',
        line: 'rgb(var(--color-line) / <alpha-value>)',
        txt: 'rgb(var(--color-txt) / <alpha-value>)',
        txt2: 'rgb(var(--color-txt2) / <alpha-value>)',
        good: 'rgb(var(--color-good) / <alpha-value>)',
        bad: 'rgb(var(--color-bad) / <alpha-value>)',
        sun: 'rgb(var(--color-sun) / <alpha-value>)',
        violet: 'rgb(var(--color-violet) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['e-Ukraine', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
};
