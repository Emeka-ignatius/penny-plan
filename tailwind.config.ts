import type { Config } from "tailwindcss";

export default {
    darkMode: ["class"],
    content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
  	extend: {
  		colors: {
  			pp: {
  				canvas: 'var(--pp-canvas)',
  				surface: 'var(--pp-surface)',
  				sunken: 'var(--pp-sunken)',
  				ink: 'var(--pp-ink)',
  				'ink-muted': 'var(--pp-ink-muted)',
  				'ink-subtle': 'var(--pp-ink-subtle)',
  				outline: 'var(--pp-outline)',
  				'outline-strong': 'var(--pp-outline-strong)',
  				handle: 'var(--pp-handle)',
  				'input-border': 'var(--pp-input-border)',
  				'selected-border': 'var(--pp-selected-border)',
  				'chart-bar': 'var(--pp-chart-bar)',
  				navy: 'var(--pp-navy)',
  				'on-navy': 'var(--pp-on-navy)',
  				hero: 'var(--pp-hero)',
  				stage: 'var(--pp-stage)',
  				'on-hero': 'var(--pp-on-hero)',
  				brand: 'var(--pp-brand)',
  				'brand-hover': 'var(--pp-brand-hover)',
  				'brand-pressed': 'var(--pp-brand-pressed)',
  				'on-brand': 'var(--pp-on-brand)',
  				'brand-container': 'var(--pp-brand-container)',
  				'on-brand-container': 'var(--pp-on-brand-container)',
  				'brand-on-dark': 'var(--pp-brand-on-dark)',
  				income: 'var(--pp-income)',
  				'income-container': 'var(--pp-income-container)',
  				warning: 'var(--pp-warning)',
  				'warning-container': 'var(--pp-warning-container)',
  				error: 'var(--pp-error)',
  				'error-container': 'var(--pp-error-container)',
  				info: 'var(--pp-info)',
  				'info-container': 'var(--pp-info-container)',
  				scrim: 'var(--pp-scrim)'
  			},
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		fontFamily: {
  			display: ['var(--font-display)', 'Inter', 'system-ui', 'sans-serif']
  		},
  		fontSize: {
  			'display-lg': ['40px', { lineHeight: '1.1', letterSpacing: '-0.03em', fontWeight: '800' }],
  			'amount-hero': ['36px', { lineHeight: '1.1', letterSpacing: '-0.02em', fontWeight: '700' }],
  			'headline-lg': ['28px', { lineHeight: '1.2', letterSpacing: '-0.02em', fontWeight: '700' }],
  			'headline-md': ['22px', { lineHeight: '1.25', letterSpacing: '-0.01em', fontWeight: '700' }],
  			'title-md': ['18px', { lineHeight: '1.3', fontWeight: '600' }],
  			'amount-md': ['17px', { lineHeight: '1.3', fontWeight: '600' }],
  			'body-lg': ['17px', { lineHeight: '1.5', fontWeight: '400' }],
  			'body-md': ['16px', { lineHeight: '1.5', fontWeight: '400' }],
  			'body-sm': ['14px', { lineHeight: '1.45', fontWeight: '400' }],
  			'label-lg': ['16px', { lineHeight: '1.25', fontWeight: '600' }],
  			'label-md': ['14px', { lineHeight: '1.25', fontWeight: '600' }],
  			'label-sm': ['12px', { lineHeight: '1.2', letterSpacing: '0.02em', fontWeight: '600' }],
  			overline: ['12px', { lineHeight: '1.2', letterSpacing: '0.08em', fontWeight: '700' }]
  		},
  		spacing: {
  			touch: '48px',
  			nav: '64px',
  			rail: '248px'
  		},
  		maxWidth: {
  			content: '1120px',
  			reading: '680px'
  		},
  		boxShadow: {
  			'pp-2': 'var(--pp-shadow-2)',
  			'pp-3': 'var(--pp-shadow-3)'
  		},
  		transitionTimingFunction: {
  			pp: 'cubic-bezier(0.2, 0, 0, 1)'
  		},
  		borderRadius: {
  			'pp-sm': '8px',
  			'pp-md': '12px',
  			'pp-lg': '16px',
  			'pp-xl': '24px',
  			sheet: '28px',
  			'sheet-lg': '40px',
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
