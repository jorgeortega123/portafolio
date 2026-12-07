import { heroui } from "@heroui/theme";
import type { Config } from "tailwindcss";
import colors from "tailwindcss/colors";

// Color primario del portafolio: navy #17175a (rampa derivada H240).
// Se registra a través del plugin de HeroUI porque este replaces la clave
// `primary` de theme.extend.colors — así las utilidades (bg-primary-600, …)
// y los componentes HeroUI (Button color="primary") usan la misma escala.
const primaryScale = {
  50: "#f0f0fa",
  100: "#cacae5",
  200: "#a1a1d8",
  300: "#7777c6",
  400: "#4949a9",
  500: "#1f1f74",
  600: "#17175a",
  700: "#131348",
  800: "#101038",
  900: "#0d0d26",
  950: "#080815",
  DEFAULT: "#17175a",
  foreground: "#ffffff",
};

const config: Config = {
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx}",
    // Solo los componentes de HeroUI que se usan (avisos del límite del generador de fondos).
    "./node_modules/@heroui/theme/dist/components/{toast,spinner}.{js,mjs}",
  ],
  theme: {
    extend: {
      // Sistema visual del sitio: tinta (oscuro), blanco y una señal naranja.
      colors: {
        ink: {
          DEFAULT: "#0B0B14",
          950: "#07070D",
          900: "#0B0B14",
          800: "#12121D",
          700: "#1B1B29",
          600: "#2A2A3B",
          500: "#3D3D52",
        },
        // Fondo blanco puro con grises neutros (sin tono crema).
        paper: {
          DEFAULT: "#FFFFFF",
          50: "#FAFAFA",
          100: "#F5F5F5",
          200: "#EDEDED",
          300: "#D4D4D4",
          400: "#A3A3A3",
        },
        signal: {
          DEFAULT: "#FF5A1F",
          300: "#FF9B73",
          400: "#FF7744",
          500: "#FF5A1F",
          600: "#E2470F",
          700: "#B4380B",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "Segoe UI", "PingFang SC", "Microsoft YaHei", "sans-serif"],
        hand: ["Patrick Hand", "Comic Neue", "ui-rounded", "cursive"],
        mono: ["JetBrains Mono", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
      letterSpacing: {
        tightest: "-0.045em",
      },
      keyframes: {
        marquee: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
        "flow-dot": {
          "0%": { top: "0%", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { top: "100%", opacity: "0" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        blink: {
          "0%, 49%": { opacity: "1" },
          "50%, 100%": { opacity: "0" },
        },
        loading: {
          from: { transform: "translateX(-100%)" },
          to: { transform: "translateX(400%)" },
        },
        "flow-x": {
          "0%": { left: "0%", opacity: "0" },
          "10%": { opacity: "1" },
          "90%": { opacity: "1" },
          "100%": { left: "100%", opacity: "0" },
        },
      },
      animation: {
        marquee: "marquee 40s linear infinite",
        "flow-dot": "flow-dot 3.2s cubic-bezier(.6,0,.4,1) infinite",
        "fade-in": "fade-in 1.2s ease forwards",
        blink: "blink 1s steps(1) infinite",
        loading: "loading 1.4s ease-in-out infinite",
        "flow-x": "flow-x 3s cubic-bezier(.6,0,.4,1) infinite",
      },
    },
  },
  plugins: [
    heroui({
      themes: {
        light: { colors: { primary: primaryScale } },
        dark: { colors: { primary: primaryScale } },
      },
    }),
  ],
  darkMode: "class",
};

export default config;
