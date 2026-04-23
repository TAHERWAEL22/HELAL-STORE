import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        helal: {
          primary: "#0A192F", // Deep Blue/Black
          secondary: "#112240", // Lighter Deep Blue
          accent: "#FFD700", // Gold/Yellow
          text: "#E6F1FF", // Light Blue/White Text
          muted: "#8892B0", // Muted Text
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      fontFamily: {
        sans: ['var(--font-inter)'], // Assuming Inter is set up in layout
      },
    },
  },
  plugins: [],
};
export default config;
