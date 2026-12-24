const defaultColors = require('tailwindcss/colors');

/** @type {import('tailwindcss').Config} */
module.exports = {
  // darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    container: {
      center: true,
      padding: '2rem',
      screens: {
        '2xl': '1400px',
      },
    },
    extend: {
      colors: {
        border: 'hsl(var(--border))',
        input: 'hsl(var(--input))',
        ring: 'hsl(var(--ring))',
        background: 'hsl(var(--background))',
        foreground: 'hsl(var(--foreground))',
        primary: {
          DEFAULT: 'hsl(var(--primary))',
          foreground: 'hsl(var(--primary-foreground))',
        },
        secondary: {
          DEFAULT: 'hsl(var(--secondary))',
          foreground: 'hsl(var(--secondary-foreground))',
        },
        destructive: {
          DEFAULT: 'hsl(var(--destructive))',
          foreground: 'hsl(var(--destructive-foreground))',
        },
        muted: {
          DEFAULT: 'hsl(var(--muted))',
          foreground: 'hsl(var(--muted-foreground))',
        },
        accent: {
          DEFAULT: 'hsl(var(--accent))',
          foreground: 'hsl(var(--accent-foreground))',
        },
        popover: {
          DEFAULT: 'hsl(var(--popover))',
          foreground: 'hsl(var(--popover-foreground))',
        },
        card: {
          DEFAULT: 'hsl(var(--card))',
          foreground: 'hsl(var(--card-foreground))',
        },
        sidebar: '#072C50',
        'win-navy': '#072C50',
        'win-gold': '#EAAD07',
        gray: '#072C50',
        'light-gray': '#D9D9D9',
        'dark-gray': '#804100',
        'main-bg': '#F5F7FA',
        'dark-gray2': '#5F5F5F',
        light: '#F6FFF8',
        green: {
          ...defaultColors.green,
          DEFAULT: '#EAAD07',
        },
        green3: '#EAAD07',
        'odds-red': '#F5DAD7',
        'odds-blue': '#E7EEF8',
        'light-green': '#fffbeb',
        'table-green': '#BEFFBE',
        green2: '#07DC24',
        blue: '#2E70E8',
        purple: '#6654E6',
        purple3: '#231F20',
        danger: '#EA2229',
        'dark-green': '#356D28',
        'red-text': '#FF1616',
        brown: '#804100',
        'dark-blue': '#000080',
        pink: '#F246A2',
        'green-shade': '#837800',
        'grayish-blue': '#67727E',
        brown1: '#371F0A',
        'odd-pink': {
          100: '#FDD4DD',
          300: '#FBBFCB',
          500: '#FAA9BA',
        },
        'odd-blue': {
          100: '#B9DDF7',
          300: '#95CCF3',
          500: '#72BBEF',
        },
        textcolor: '#000000',
        modalBg: '#ffff',
        chart: {
          1: 'hsl(var(--chart-1))',
          2: 'hsl(var(--chart-2))',
          3: 'hsl(var(--chart-3))',
          4: 'hsl(var(--chart-4))',
          5: 'hsl(var(--chart-5))',
        },
      },
      borderRadius: {
        lg: 'var(--radius)',
        md: 'calc(var(--radius) - 2px)',
        sm: 'calc(var(--radius) - 4px)',
      },
      keyframes: {
        'accordion-down': {
          from: {
            height: 0,
          },
          to: {
            height: 'var(--radix-accordion-content-height)',
          },
        },
        'accordion-up': {
          from: {
            height: 'var(--radix-accordion-content-height)',
          },
          to: {
            height: 0,
          },
        },
        'fade-in': {
          from: {
            opacity: 0,
          },
          to: {
            opacity: 1,
          },
        },
        'fade-out': {
          from: {
            opacity: 1,
          },
          to: {
            opacity: 0,
          },
        },
        'slide-in-from-top': {
          from: {
            transform: 'translateY(-100%)',
          },
          to: {
            transform: 'translateY(0)',
          },
        },
        'slide-in-from-bottom': {
          from: {
            transform: 'translateY(100%)',
          },
          to: {
            transform: 'translateY(0)',
          },
        },
        'slide-in-from-left': {
          from: {
            transform: 'translateX(-100%)',
          },
          to: {
            transform: 'translateX(0)',
          },
        },
        'slide-in-from-right': {
          from: {
            transform: 'translateX(100%)',
          },
          to: {
            transform: 'translateX(0)',
          },
        },
        blob: {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(30px, -40px) scale(1.1)' },
          '66%': { transform: 'translate(-25px, 25px) scale(0.95)' },
        },
        'gradient-x': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'float-y': {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'twinkle': {
          '0%, 100%': { opacity: 0.2, transform: 'scale(0.8)' },
          '50%': { opacity: 1, transform: 'scale(1.2)' },
        },
        bell: {
          '0%, 100%': { transform: 'rotate(0deg)' },
          '20%': { transform: 'rotate(12deg)' },
          '40%': { transform: 'rotate(-10deg)' },
          '60%': { transform: 'rotate(6deg)' },
          '80%': { transform: 'rotate(-4deg)' },
        },
        shrink: {
          from: { width: '100%' },
          to: { width: '0%' },
        },
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out',
        'fade-in': 'fade-in 0.2s ease-out',
        'fade-out': 'fade-out 0.2s ease-out',
        'slide-in-from-top': 'slide-in-from-top 0.3s ease-out',
        'slide-in-from-bottom': 'slide-in-from-bottom 0.3s ease-out',
        'slide-in-from-left': 'slide-in-from-left 0.3s ease-out',
        'slide-in-from-right': 'slide-in-from-right 0.3s ease-out',
        blob: 'blob 9s infinite ease-in-out',
        'gradient-x': 'gradient-x 6s ease infinite',
        shimmer: 'shimmer 2.5s linear infinite',
        'float-y': 'float-y 4s ease-in-out infinite',
        twinkle: 'twinkle 3s ease-in-out infinite',
        bell: 'bell 1s ease-in-out infinite',
      },
      fontFamily: {
        poppins: ['Poppins'],
        montserrat: ['Montserrat', 'sans-serif'],
      },
      backgroundImage: {
        'green-gradient': 'linear-gradient(90deg, #04B31C 0%, #08E226 52.88%, #00A417 100%)',
        'green-gradient2': 'linear-gradient(90deg, #08DE25 0%, #06AB1D 50%, #00A417 100%)',
        'golden-gredient': 'linear-gradient(180deg, #fec733 0%, #fbac40 100%)',
        'btn-gradient': 'linear-gradient(180deg, #fec733 0%, #fbac40 100%)',
        tableHead: 'linear-gradient(90deg, #072C50 0%, #0a3d6e 100%)',
        'login-gradient': 'linear-gradient(135deg, #072C50 0%, #0e4d8a 100%)',
        header: 'linear-gradient(180deg, #072C50 0%, #083258 100%)',
        'active-sidebar': 'linear-gradient(90deg, #fec733, #18162a00)',
      },
      boxShadow: {
        'white-shadow': '2px 3px 12px 0px rgba(255,255,255,0.15)',
        'black-shadow': '1px 2px 1px 0px #000000',
        'green-shadow': '0px 0px 7px 0px #EAAD07',
        'black-shadow2': '0px 4px 16px 0px rgba(7,44,80,0.12)',
        'navy-shadow': '0px 4px 20px 0px rgba(7,44,80,0.15)',
        'gold-shadow': '0px 4px 16px 0px rgba(234,173,7,0.30)',
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
};
