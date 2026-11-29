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
        navy: {
          950: '#060D1A',
          900: '#0B1930',
          850: '#0F213E',
          800: '#142C52',
          700: '#1E3A6B',
          600: '#2A4D8B',
        },
        hsr: {
          blue: '#1E60D5',
          lightBlue: '#3B82F6',
          teal: '#00C896',
          cyan: '#06B6D4',
          gold: '#F59E0B',
          red: '#EF4444'
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      animation: {
        'pulse-fast': 'pulse 1.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'train-glide': 'glide 3s ease-in-out infinite',
      },
      keyframes: {
        glide: {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(10px)' },
        }
      }
    },
  },
  plugins: [],
}
