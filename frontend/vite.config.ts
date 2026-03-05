import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';

// Vite 配置：React + TypeScript
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    open: true,
    proxy: {
      // 将以 /api 开头的请求代理到后端 Node 服务，便于本地联调
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true
      }
    }
  }
});

