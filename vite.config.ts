import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  base: '/habit-dating-sim-app/',
  plugins: [
    react(),
    tailwindcss(),
    // App instalable: abre a pantalla completa y sin internet. Se actualiza sola al publicar.
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Habit Dating Sim',
        short_name: 'Dating Sim',
        description: 'Tus hobbies viven contigo. Cúmpleles o se van.',
        lang: 'es-MX',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#2a1240',
        theme_color: '#2a1240',
        icons: [
          { src: 'icono-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icono-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icono-maskable.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,png,webp,woff2}'] },
    }),
  ],
})
