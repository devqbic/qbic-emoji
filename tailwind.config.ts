import type { Config } from "tailwindcss";

export default {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },

      cursor: {
        // pointer: "url('/cursor/8664848_hand_pointer_icon.svg'), auto",
        grabbing: "url('/cursor/9024676_hand_grabbing_light_icon.svg'), auto",
        grab: "url('/cursor/9026782_hand_thin_icon.svg'), auto",
      },
    },
  },
  plugins: [],
} satisfies Config;
