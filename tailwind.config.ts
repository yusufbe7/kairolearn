import type { Config } from "tailwindcss";
import animate from "tailwindcss-animate";

/**
 * Repoly design tokens.
 *
 * Ranglar juda oz: fon deyarli qora, matn oq, chegaralar shaffof oq.
 * `brand` (muzli periwinkle) — faqat "progress / hozirgi holat" uchun.
 * `violet` — faqat AI va mahorat (mastery) belgilari uchun.
 * Shu ikki rangdan tashqari hech qanday rang ishlatilmaydi — bu UI ni
 * jiddiy developer asbobiga o'xshatib turadi.
 */
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}", "./data/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#060709",
        foreground: "#ECEDEF",
        panel: "#0B0C0F",
        card: { DEFAULT: "#0F1115", foreground: "#ECEDEF" },
        primary: { DEFAULT: "#ECEDEF", foreground: "#08090B" },
        secondary: { DEFAULT: "rgba(255,255,255,0.035)", foreground: "#ECEDEF" },
        muted: { DEFAULT: "rgba(255,255,255,0.04)", foreground: "#9096A0" },
        dim: "#5E636C",
        brand: { DEFAULT: "#93ABFF", foreground: "#0B0F1C" },
        violet: { DEFAULT: "#B69CFF", foreground: "#140E24" },
        success: "#6EDCA0",
        warning: "#EDB866",
        destructive: { DEFAULT: "#F08A8A", foreground: "#08090B" },
        border: "rgba(255,255,255,0.065)",
        "border-strong": "rgba(255,255,255,0.12)",
        input: "rgba(255,255,255,0.065)",
        ring: "rgba(147,171,255,0.6)",
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      borderRadius: { lg: "16px", md: "10px", sm: "8px" },
      keyframes: {
        shimmer: { from: { backgroundPosition: "200% 0" }, to: { backgroundPosition: "-200% 0" } },
        "fade-up": { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
        "pulse-ring": {
          "0%": { boxShadow: "0 0 0 0 rgba(147,171,255,0.35)" },
          "70%": { boxShadow: "0 0 0 10px rgba(147,171,255,0)" },
          "100%": { boxShadow: "0 0 0 0 rgba(147,171,255,0)" },
        },
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-4px)" },
          "75%": { transform: "translateX(4px)" },
        },
      },
      animation: {
        shimmer: "shimmer 1.2s linear infinite",
        "fade-up": "fade-up .35s cubic-bezier(.2,.8,.2,1) both",
        "pulse-ring": "pulse-ring 2.4s ease-out infinite",
        shake: "shake .3s ease-in-out 2",
      },
    },
  },
  plugins: [animate],
};
export default config;
