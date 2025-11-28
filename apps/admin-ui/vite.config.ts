import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    server: {
        port: 3001,
        proxy: {
            '/api': 'http://localhost:3001' // Proxy API requests to the Express server if running in dev mode separately, but here we run Express serving Vite
        }
    }
})
