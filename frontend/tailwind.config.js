/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        slate: {
          950: '#0B1120',
          900: '#0F172A',
          850: '#111C33',
          800: '#1E293B',
        },
        mesh: {
          cyan: '#22D3EE',
          purple: '#A78BFA',
          pink: '#F472B6',
          violet: '#8B5CF6',
          fuchsia: '#D946EF',
          blue: '#3B82F6',
          emerald: '#34D399',
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        bengali: ['"Hind Siliguri"', '"Plus Jakarta Sans"', 'sans-serif'],
      },
      boxShadow: {
        'glass-inset': 'inset 0 1px 0 0 rgba(255,255,255,0.08)',
        'glow-cyan': '0 0 40px -8px rgba(34,211,238,0.55)',
        'glow-purple': '0 0 40px -8px rgba(167,139,250,0.55)',
        'glow-pink': '0 0 40px -8px rgba(244,114,182,0.55)',
        card: '0 20px 60px -20px rgba(2,6,23,0.8)',
      },
      backgroundImage: {
        'gradient-text': 'linear-gradient(90deg,#22D3EE,#A78BFA,#F472B6)',
        'mesh-dark': 'radial-gradient(at 20% 20%,rgba(34,211,238,0.28) 0,transparent 45%),radial-gradient(at 80% 15%,rgba(167,139,250,0.28) 0,transparent 45%),radial-gradient(at 70% 75%,rgba(244,114,182,0.25) 0,transparent 50%)',
        'noise': 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
      },
      animation: {
        'mesh-spin': 'mesh-spin 24s ease-in-out infinite',
        'mesh-shift': 'mesh-shift 28s ease-in-out infinite',
        'fade-in': 'fade-in 0.6s ease forwards',
        'float-slow': 'float 9s ease-in-out infinite',
        'shimmer': 'shimmer 2.2s linear infinite',
        'pop-in': 'pop-in 0.5s cubic-bezier(0.16,1,0.3,1) forwards',
      },
      keyframes: {
        'mesh-spin': {
          '0%,100%': { transform: 'translate3d(0,0,0) scale(1) rotate(0deg)' },
          '33%': { transform: 'translate3d(6%,8%,0) scale(1.15) rotate(10deg)' },
          '66%': { transform: 'translate3d(-5%,-6%,0) scale(0.95) rotate(-8deg)' },
        },
        'mesh-shift': {
          '0%,100%': { transform: 'translate(0,0)' },
          '50%': { transform: 'translate(-3%,4%)' },
        },
        'fade-in': {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-18px)' },
        },
        shimmer: {
          from: { 'background-position': '200% 0' },
          to: { 'background-position': '-200% 0' },
        },
        'pop-in': {
          from: { opacity: '0', transform: 'scale(0.6)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
}
