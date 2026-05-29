module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#991b1b', // Deep red
          hover: '#7f1d1d',   // Darker red for hover
        },
        secondary: {
          DEFAULT: '#1f2937', // Dark gray
          light: '#374151',
          dark: '#111827',
        },
        accent: {
          DEFAULT: '#ef4444', // Red accent
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
