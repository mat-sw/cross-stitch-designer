import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { execSync } from 'node:child_process'

// Shown in the footer. `v1.5` on a tagged commit, `v1.5+3` three commits after it, the bare hash when there is no tag.
const version = (() => {
    try {
        const d = execSync('git describe --tags --always', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
        const m = /^(v[\d.]+)-(\d+)-g[0-9a-f]+$/.exec(d)
        return m ? `${m[1]}+${m[2]}` : d
    } catch {
        return 'dev'
    }
})()

// https://vitejs.dev/config/
export default defineConfig(({ command, isPreview }) => ({
    plugins: [react()],
    define: { __APP_VERSION__: JSON.stringify(version) },
    // GitHub Pages serves the site under /<repo>/; dev keeps /; `vite preview` runs as 'serve', hence isPreview
    base: command === 'build' || isPreview ? '/cross-stitch-designer/' : '/',
    server: {
        host: true,
        port: 3000
    }
}))
