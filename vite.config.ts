/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Tailwind v4 runs as a Vite plugin: no tailwind.config.js or postcss.config.js needed.
// Theme tokens (colours, fonts, shadows) live in src/index.css under @theme.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    // The tested code is plain logic (money, coupons, validation, dates), so Node is
    // enough: no browser environment needed.
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
})
