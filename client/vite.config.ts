/// <reference types="vitest/config" />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Fonts the first screen of every page uses: the display serif and the body sans (Latin). */
const CRITICAL_FONTS = [
  /fraunces-latin-opsz-normal-[\w-]+\.woff2$/,
  /inter-latin-wght-normal-[\w-]+\.woff2$/,
];

/**
 * Preloads the critical fonts from index.html. Without this the browser finds them only after the
 * app's JavaScript has run and drawn text, which delays the first big heading on every page.
 */
function preloadFonts(): Plugin {
  return {
    name: 'lasang:preload-fonts',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const files = Object.keys(ctx.bundle ?? {});
        return CRITICAL_FONTS.flatMap((pattern) => files.filter((f) => pattern.test(f))).map(
          (file) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: `/${file}`,
              crossorigin: '',
            },
            injectTo: 'head',
          }),
        );
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFonts()],
  server: {
    port: 5173,
    // In development the client calls /api/... and Vite forwards it to the Express server.
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET ?? 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  build: { sourcemap: true },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
