/// <reference types="vitest/config" />
import path from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
  test: {
    environment: 'jsdom',
    environmentMatchGlobs: [['supabase/**', 'node']],
    include: ['src/**/*.test.{ts,tsx}', 'supabase/**/*.test.ts'],
    setupFiles: './src/test/setup.ts',
    globals: true,
    css: false,
  },
})
