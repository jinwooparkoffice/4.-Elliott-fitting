import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'url'
import { dirname, resolve } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const devServerHost = process.env.VITE_DEV_HOST || '127.0.0.1'
const devServerPort = Number(process.env.VITE_DEV_PORT || 3000)

// https://vitejs.dev/config/
export default defineConfig({
  // root는 기본값 사용 (index.html과 같은 디렉토리)
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: resolve(__dirname, 'index.html'),
    },
  },
  // 개발 서버 설정은 로컬 개발 환경에서만 사용
  server: process.env.NODE_ENV === 'development' ? {
    // `0.0.0.0`는 일부 macOS/제한된 환경에서 인터페이스 조회 오류를 유발할 수 있어
    // 기본값은 루프백 주소로 두고, 필요할 때만 환경 변수로 덮어쓴다.
    host: devServerHost,
    port: devServerPort,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      }
    }
  } : undefined
})
