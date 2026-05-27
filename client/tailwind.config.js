/** @type {import('tailwindcss').Config} */

import plugin from "tailwindcss/plugin";

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],

  theme: {
    extend: {},
  },

  plugins: [
    plugin(function ({ addUtilities }) {
      addUtilities({
        ".style-3d": {
          transformStyle: "preserve-3d",
        },
      });
    }),
  ],
};