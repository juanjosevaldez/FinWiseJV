/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        // React in its own chunk; Recharts (+ d3) only loads with the first chart.
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;
          if (/node_modules\/(react|react-dom|scheduler)\//.test(id)) return 'react';
          if (/node_modules\/(recharts|d3-|victory-vendor|lodash|react-smooth|recharts-scale|decimal\.js-light|eventemitter3|tiny-invariant|clsx|react-is|prop-types|fast-equals|dom-helpers|react-transition-group|internmap)/.test(id)) return 'charts';
          return undefined;
        },
      },
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
