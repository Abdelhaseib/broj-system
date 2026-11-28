/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        forest: {
          DEFAULT: "#234B36",
          dark: "#1A3929",
          light: "#2F6247",
        },
        sage: {
          DEFAULT: "#8BAF76",
          light: "#DCE8D4",
          dark: "#6E9459",
        },
        cream: {
          DEFAULT: "#F7F5EC",
          dark: "#EDE9DA",
        },
        "dark-text": "#26352B",
      },
      fontFamily: {
        sans: ["Cairo", "Tajawal", "sans-serif"],
        tajawal: ["Tajawal", "Cairo", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(35, 75, 54, 0.12)",
        card: "0 4px 20px -4px rgba(35, 75, 54, 0.08)",
      },
    },
  },
  plugins: [],
};
