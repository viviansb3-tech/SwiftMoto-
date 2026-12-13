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
        liquid: {
          abyss: '#012624',
          deep: '#011d1c',
          kelp: '#003734',
          mist: '#edfffe',
        },
        platinum: '#ffffff',
        silver: {
          mist: '#bbc7c6',
        },
        ash: '#f2f2f2',
        slate: {
          deep: '#707777',
        },
        lavender: {
          phosphor: '#fde9ff',
        },
        bioluminescent: '#00827c',
        aurora: '#cbfffc',
      },
      fontFamily: {
        sans: ['"DM Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        matter: ['"DM Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"DM Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        arial: ['Arial', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'sm': '4px',
        'DEFAULT': '6px',
        'md': '6px',
        'lg': '8px',
        'xl': '12px',
        '2xl': '16px',
        'card': '16px',
        'btn': '6px',
      },
      letterSpacing: {
        'tight-display': '-0.046em',
        'tight-heading': '-0.04em',
        'tight-sub': '-0.02em',
        'tracked-label': '0.08em',
        'tracked-wide': '0.12em',
        'tracked-widest': '0.15em',
      },
      boxShadow: {
        'none': 'none',
      }
    },
  },
  plugins: [],
}
