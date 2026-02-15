import type { Config } from "tailwindcss";

export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        "nusa-teal": "#4E7C7A",
        "nusa-sand": "#E7DCCB",
        "nusa-terracotta": "#B86B55",
        "nusa-indigo": "#3E4C6D",
        "nusa-cream": "#F7F3EC",
      },
      boxShadow: {
        soft: "0 10px 30px rgba(0,0,0,0.06)",
      },
      borderRadius: {
        "2xl": "1.25rem",
      },
      maxWidth: {
        mobile: "430px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
