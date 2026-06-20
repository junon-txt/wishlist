/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Priority scale (1 = nice to have .. 5 = grail).
        priority: {
          1: "#64748b",
          2: "#0ea5e9",
          3: "#22c55e",
          4: "#f59e0b",
          5: "#ef4444",
        },
      },
    },
  },
  plugins: [],
};
