/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Official MCKVIE 2027 Palette
        jet: '#0D0E12',         // Primary Background: Jet / Pitch Black
        terminal: '#141C2B',    // Secondary Surface: Terminal Dark Navy
        amber: {
          DEFAULT: '#F7A81B',   // Primary Accent: Cyber Amber / Gold
          cyber: '#F7A81B',
          glow: 'rgba(247, 168, 27, 0.25)',
          hover: '#E09614'
        },
        electric: {
          blue: '#1B75BC',      // Tech Accent: Electric Code Blue
          DEFAULT: '#1B75BC'
        },
        crisp: {
          white: '#F4F6F9',     // Neutral / Typography: Crisp Hoodie White
          DEFAULT: '#F4F6F9'
        },
        goggle: {
          slate: '#6E7785',     // Metallic Mid-tone: Slate Goggle Grey
          DEFAULT: '#6E7785'
        }
      },
      colors: {
        // Dispatch Desk semantic tokens (ContactExperience design)
        bg: '#F6F7F9',
        surface: '#FFFFFF',
        ink: '#0B0F19',
        'ink-muted': '#475569',
        'ink-subtle': '#94A3B8',
        accent: '#2563EB',
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        display: ['Bricolage Grotesque', 'Space Grotesk', 'sans-serif'],
        mono: ['Fira Code', 'JetBrains Mono', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'glow': 'glow 3s ease-in-out infinite alternate',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%': { filter: 'drop-shadow(0 0 10px rgba(247, 168, 27, 0.3))' },
          '100%': { filter: 'drop-shadow(0 0 25px rgba(27, 117, 188, 0.6))' },
        }
      }
    },
  },
  plugins: [],
}
