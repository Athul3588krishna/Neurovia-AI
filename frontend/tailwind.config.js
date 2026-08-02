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
        neuro: {
          dark: '#0B0F19',
          card: 'rgba(17, 24, 39, 0.7)',
          accent: '#6366F1', // Indigo accent
          cyan: '#06B6D4',   // Cyan highlights
          emerald: '#10B981',// High wellness green
          amber: '#F59E0B',  // Moderate risk amber
          rose: '#EF4444',   // Severe risk red
          border: 'rgba(255, 255, 255, 0.1)',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
      },
      backgroundImage: {
        'hero-gradient': 'radial-gradient(circle at 50% 0%, rgba(99, 102, 241, 0.15), transparent 70%)',
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0.02) 100%)',
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-glow': '0 0 25px rgba(99, 102, 241, 0.25)',
        'cyan-glow': '0 0 25px rgba(6, 182, 212, 0.25)',
      },
      backdropBlur: {
        'glass': '16px',
      }
    },
  },
  plugins: [],
}
