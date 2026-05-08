import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Custom plugin to print the Admin page URL when the dev server starts
function adminLinkPlugin() {
  return {
    name: 'admin-link',
    configureServer(server: any) {
      server.httpServer?.once('listening', () => {
        const address = server.httpServer.address()
        const port = address?.port ?? 5173
        const host = 'localhost'
        console.log('\n\x1b[36m  🔐 Admin Page →\x1b[0m \x1b[4m\x1b[35mhttp://' + host + ':' + port + '/admin\x1b[0m\n')
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), adminLinkPlugin()],
})
