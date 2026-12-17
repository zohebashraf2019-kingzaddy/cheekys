import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        midnight: "#0B080D",
        luxe: "#151017",
        hot: "#FF2585",
        neon: "#FF4FA3",
        blush: "#FFD6E7",
        rosegold: "#D9A08B",
        champagne: "#E6C29A",
        ivory: "#FFF8FB",
      },
      fontFamily: {
        script: ['"Great Vibes"', "cursive"],
        serif: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ["Poppins", "system-ui", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 24px rgba(255,37,133,.45), 0 0 2px rgba(255,79,163,.9)",
        soft: "0 20px 50px -20px rgba(11,8,13,.35)",
      },
      keyframes: {
        twinkle: { "0%,100%": { opacity: "0.15", transform: "scale(.8)" }, "50%": { opacity: "1", transform: "scale(1)" } },
        floaty: { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(8px)" } },
      },
      animation: {
        twinkle: "twinkle 3.2s ease-in-out infinite",
        floaty: "floaty 2.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
} satisfies Config;
