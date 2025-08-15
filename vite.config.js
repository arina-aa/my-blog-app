// vite.config.js
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // Основной API
      '/api': {
        // target: 'http://91.220.155.234:8080/FrontTestingService-back/',
        target: 'http://localhost:3001',
        changeOrigin: true,
        // rewrite: (path) => path.replace(/^\/api/, ''),
        // onProxyReq: (proxyReq, req, res) => {
        //   console.log('Прокси: ', req.method, req.url, '→', proxyReq.getHeader('host'));
        // },
        // onProxyRes: (proxyRes, req, res) => {
        //   console.log('Ответ от сервера:', proxyRes.statusCode, req.url);
        // }
      },
      '/auth': {
        // target: 'http://91.220.155.234:8080/FrontTestingService-auth/',
        changeOrigin: true,
        target: 'http://localhost:3001',
        // rewrite: (path) => path.replace(/^\/auth/, '')
      }
    }
  }
});