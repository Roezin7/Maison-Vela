import { defineConfig } from 'vite'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Lista las fotos reales de /public en build (virtual:real-images) para que
// el cliente sepa al instante cuáles existen, sin probar URLs una por una —
// eso mostraba el render ilustrado unos segundos antes de cada foto.
function realImagesManifest() {
  const virtualId = 'virtual:real-images'
  const resolvedId = '\0' + virtualId

  const scan = () => {
    const manifest = {}
    for (const dir of ['products', 'lifestyle']) {
      let files = []
      try {
        files = readdirSync(resolve(__dirname, 'public', dir))
      } catch {
        continue
      }
      // Mismo orden de preferencia que antes: webp > png > jpg
      for (const ext of ['.jpeg', '.jpg', '.png', '.webp']) {
        for (const file of files) {
          if (file.toLowerCase().endsWith(ext)) {
            manifest[`/${dir}/${file.slice(0, -ext.length)}`] = `/${dir}/${file}`
          }
        }
      }
    }
    return manifest
  }

  return {
    name: 'real-images-manifest',
    resolveId(id) {
      if (id === virtualId) return resolvedId
    },
    load(id) {
      if (id === resolvedId) return `export default ${JSON.stringify(scan())}`
    },
    // En dev, soltar/quitar una foto en public/ refresca el manifiesto solo
    configureServer(server) {
      server.watcher.on('all', (_event, file) => {
        if (!/[\\/]public[\\/](products|lifestyle)[\\/]/.test(file)) return
        const mod = server.moduleGraph.getModuleById(resolvedId)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
          server.ws.send({ type: 'full-reload' })
        }
      })
    },
  }
}

// Two entry points:
//   index.html  → public storefront
//   admin.html  → private metrics dashboard (/admin)
export default defineConfig({
  plugins: [react(), tailwindcss(), realImagesManifest()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        admin: resolve(__dirname, 'admin.html'),
      },
    },
  },
  server: {
    // In dev, forward API calls to the local backend (server/).
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
})
