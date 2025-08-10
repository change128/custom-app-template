import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'


const prefix = "/mock/6898ae3f0df2206acccd9e87/supos-mock-api"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      [prefix]: {
        target: 'https://mock.mengxuegu.com',
        changeOrigin: true,
      },
    },
  },
})
