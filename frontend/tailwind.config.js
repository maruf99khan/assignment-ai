/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        paper: {
          DEFAULT: "#FAF6F0",
          dark: "#F3EDE2",
          deep: "#EAE2D3",
        },
        ink: {
          DEFAULT: "#221D18",
          soft: "#57534E",
          faint: "#A8A29E",
          dark: "#14110D",
        },
        flame: {
          DEFAULT: "#E4572E",
          deep: "#C2431D",
          dark: "#9C3415",
          soft: "#FBE6DC",
          ghost: "#FDF1EB",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "Segoe UI", "sans-serif"],
        display: ["Fraunces", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(34,29,24,.05), 0 10px 30px -12px rgba(34,29,24,.18)",
        lift: "0 2px 4px rgba(34,29,24,.06), 0 18px 44px -16px rgba(34,29,24,.28)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "shimmer": {
          "100%": { transform: "translateX(100%)" },
        },
        "ticker": {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "fade-up": "fade-up .35s ease-out both",
        "fade-in": "fade-in .3s ease-out both",
        shimmer: "shimmer 1.6s infinite",
        ticker: "ticker 36s linear infinite",
      },
      transitionDelay: {
        100: "100ms",
        200: "200ms",
        300: "300ms",
      },
    },
  },
  plugins: [],
};
