import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// The Groq API key is read here (server side) and injected into proxied requests,
// so it never reaches the browser bundle. The client calls the same-origin
// `/api/groq/*` path, which also sidesteps any cross-origin restriction.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  return {
    plugins: [react()],
    server: {
      proxy: {
        '/api/groq': {
          target: 'https://api.groq.com',
          changeOrigin: true,
          rewrite: (p: string) => p.replace(/^\/api\/groq/, ''),
          configure: (proxy: any) => {
            proxy.on('proxyReq', (proxyReq: any) => {
              if (env.GROQ_API_KEY) proxyReq.setHeader('Authorization', `Bearer ${env.GROQ_API_KEY}`)
            })
          },
        },
      },
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/setupTests.ts'],
    },
  } as any
})
