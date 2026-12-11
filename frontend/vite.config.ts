import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const isStaticMode = mode === 'static' || env.VITE_STANDALONE_STATIC === 'true';
  const apiTarget = env.VITE_DEV_API_TARGET || 'http://localhost:4000';

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      ...(isStaticMode
        ? {}
        : {
            proxy: {
              '/api': {
                target: apiTarget,
                changeOrigin: true,
              },
              '/uploads': {
                target: apiTarget,
                changeOrigin: true,
              },
            },
          }),
    },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  };
});
