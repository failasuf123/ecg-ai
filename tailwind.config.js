import { withUt } from "uploadthing/tw";

/** @type {import('tailwindcss').Config} */
export default withUt({
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
    // Pastikan path ini sesuai dengan struktur project Anda
    "./node_modules/@uploadthing/react/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
});