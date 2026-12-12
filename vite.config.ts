import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ command, isPreview }) => ({
    plugins: [react()],
    // GitHub Pages serves the site under /<repo>/; dev keeps /; `vite preview` runs as 'serve', hence isPreview
    base: command === 'build' || isPreview ? '/cross-stitch-designer/' : '/',
    server: {
        host: true,
        port: 3000
    }
}))
