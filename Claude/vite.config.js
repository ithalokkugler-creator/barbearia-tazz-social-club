import { defineConfig } from 'vite';

export default defineConfig({
  server: { port: 5173, host: true },
  preview: { port: 4173, host: true },
  build: { rolldownOptions: { input: { home: 'index.html', agendar: 'agendar/index.html', agendarV2: 'agendar-v2/index.html', agendarV2Equipe: 'agendar-v2/barbeiro.html', agendarV2Demo: 'agendar-v2/demo.html' } }, target: 'es2020', assetsInlineLimit: 0 },
});
