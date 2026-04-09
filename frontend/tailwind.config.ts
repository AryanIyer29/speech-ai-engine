import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "1rem",
      screens: {
        "2xl": "1280px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "Inter", "Segoe UI", "Roboto", "Arial", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
          indigo: '#4F46E5',
          cyan: '#06B6D4',
          violet: '#7C3AED'
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        neural: {
          950: '#080B14',
          900: '#0D1117',
          800: '#161B27'
        },
        glass: {
          DEFAULT: 'rgba(255,255,255,0.04)'
        }
      },
      backdropBlur: {
        glass: '24px'
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(255,255,255,0.06), 0 20px 80px rgba(0,0,0,0.35)",
        neumorphic: "6px 6px 14px rgba(0,0,0,0.6), -4px -4px 10px rgba(255,255,255,0.03)",
        "neumorphic-pressed": "inset 6px 6px 14px rgba(0,0,0,0.6), inset -4px -4px 10px rgba(255,255,255,0.03)",
      },
      backgroundImage: {
        "mesh-light":
          "radial-gradient(60% 50% at 20% 0%, rgba(59,130,246,0.22) 0%, transparent 60%), radial-gradient(50% 60% at 80% 20%, rgba(168,85,247,0.18) 0%, transparent 60%), radial-gradient(60% 60% at 50% 100%, rgba(34,197,94,0.12) 0%, transparent 60%)",
        "mesh-dark":
          "radial-gradient(60% 50% at 20% 0%, rgba(59,130,246,0.18) 0%, transparent 60%), radial-gradient(50% 60% at 80% 20%, rgba(168,85,247,0.16) 0%, transparent 60%), radial-gradient(60% 60% at 50% 100%, rgba(34,197,94,0.10) 0%, transparent 60%)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        aurora: { 
          '0%, 100%': { backgroundPosition: '0% 50%' }, 
          '50%': { backgroundPosition: '100% 50%' } 
        },
        pulseRing: { 
          '0%': { transform: 'scale(1)', opacity: '0.8' }, 
          '100%': { transform: 'scale(2)', opacity: '0' } 
        },
        float: { 
          '0%, 100%': { transform: 'translateY(0)' }, 
          '50%': { transform: 'translateY(-12px)' } 
        }
      },
      animation: {
        "fade-up": "fade-up 500ms ease-out",
        'aurora': 'aurora 20s ease infinite',
        'pulse-ring': 'pulseRing 1.5s cubic-bezier(0.4,0,0.6,1) infinite',
        'float': 'float 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config;

