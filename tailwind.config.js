/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        workbench: {
          base: '#0a0e1f',  // নেভি-ব্ল্যাক (পুরো ব্যাকগ্রাউন্ড)
          panel: '#111832',  // কার্ড/প্যানেল
          surface: '#19224a',  // হোভার/ট্যাব
          line: '#26335f',  // বর্ডার
          ink: '#e8ecf8',  // মূল টেক্সট
          muted: '#8a95b8',  // হালকা টেক্সট
          emerald: '#fbbf24',  // মূল রঙ: ফ্লাডলাইট গোল্ড (বাটন, ব্যাজ)
          mint: '#fde68a',  // হালকা গোল্ড (হাইলাইট টেক্সট)
          sky: '#38bdf8',  // নীল অ্যাকসেন্ট
          amber: '#fb923c',  // অরেঞ্জ (কীওয়ার্ড ব্যাজ)
          rose: '#f43f5e',  // এরর (লাল)
        },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '"Hind Siliguri"', 'ui-sans-serif', 'sans-serif'],
        bangla: ['"Hind Siliguri"', 'ui-sans-serif', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
};
