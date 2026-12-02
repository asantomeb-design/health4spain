/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        // Títulos: Ubuntu Condensed (brand kit H4S, 20/11/2026)
        heading: ['var(--font-heading)', 'Ubuntu Condensed', 'Ubuntu', '-apple-system', 'sans-serif'],
        // Body: Ubuntu
        body: ['var(--font-body)', 'Ubuntu', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        // Colores principales Health4Spain — brand kit real (doc Drive 1x80rZZv..., 21/10/2026)
        // OJO: #43beda/#2b3e92 eran valores antiguos de la web, el doc fuente dice explícitamente no usarlos
        primary: {
          DEFAULT: '#00AEDB',
          50: '#eafaff',
          100: '#d0f1fc',
          200: '#a3e3f7',
          300: '#6ed1f0',
          400: '#00AEDB', // Principal (cian de acento)
          500: '#0098bf',
          600: '#007a9a',
          700: '#036079',
          800: '#0a4e62',
          900: '#0d4254',
        },
        secondary: {
          DEFAULT: '#2C3F91',
          50: '#eef0fb',
          100: '#dde1f7',
          200: '#bac3ef',
          300: '#95a1e3',
          400: '#6f7fd4',
          500: '#4c5fc0',
          600: '#3849a5',
          700: '#2C3F91', // Secundario (azul de marca)
          800: '#263580',
          900: '#1f2b68',
        },
        // Grises personalizados
        gray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        },
        // Acento = cian de marca H4S
        accent: {
          DEFAULT: '#00AEDB',
          50: '#eafaff',
          100: '#d0f1fc',
          200: '#a3e3f7',
          400: '#1ebfe8',
          500: '#00AEDB',
          600: '#0098bf',
          700: '#007a9a',
        },
        // Semánticos
        success: '#10b981',
        warning: '#f59e0b',
        error: '#00AEDB',
        info: '#3b82f6',
      },
      spacing: {
        // Espaciado de secciones (reducido según feedback)
        'section': '4rem',      // 64px (antes 80px)
        'section-sm': '2.5rem', // 40px (antes 48px)
        'section-lg': '5rem',   // 80px (antes 100px)
      },
      maxWidth: {
        'container': '1280px',
        'content': '1120px',
        'narrow': '768px',
      },
      borderRadius: {
        'xl': '0.75rem',
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
      boxShadow: {
        'soft': '0 2px 15px -3px rgba(0, 0, 0, 0.07), 0 10px 20px -2px rgba(0, 0, 0, 0.04)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -2px rgba(0, 0, 0, 0.1)',
        'card-hover': '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
        'cta': '0 10px 40px -10px rgba(67, 190, 218, 0.5)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.6s ease-out forwards',
        'float': 'float 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
    },
  },
  plugins: [],
}
