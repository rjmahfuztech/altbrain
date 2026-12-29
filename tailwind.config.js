/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0edff',
          100: '#e1dbff',
          200: '#c5b8ff',
          300: '#9b8aff',
          400: '#7c6af7',
          500: '#634ee3',
          600: '#4e3bc7',
          700: '#3e2e9f',
          800: '#2f2378',
          900: '#1a1630',
          950: '#0f0c1e',
        },
        // All surface colors now use CSS variables for dark/light switching
        surface: {
          DEFAULT: 'var(--surface)',
          card: 'var(--surface-card)',
          input: 'var(--surface-input)',
          border: 'var(--surface-border)',
          muted: 'var(--surface-muted)',
        },
        // Text tokens
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          muted: 'var(--text-muted)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s infinite ease-in-out',
        'fade-in': 'fadeIn 0.2s ease-out forwards',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: 0.15 },
          '50%': { opacity: 0.35 },
        },
        fadeIn: {
          '0%': { opacity: 0, transform: 'scale(0.98)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        }
      }
    },
  },
  plugins: [],
}
