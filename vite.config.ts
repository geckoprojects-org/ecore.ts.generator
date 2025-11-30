import { defineConfig } from 'vite'
import { resolve } from 'path'

export default defineConfig({
    build: {
        target: 'node18',
        lib: {
            entry: resolve(__dirname, 'src/main.ts'),
            formats: ['es'],
            fileName: () => 'main.js'
        },
        rollupOptions: {
            external: [
                'fs',
                'path',
                'os',
                'crypto',
                'stream',
                'util',
                'child_process',
                'url',
                'process',
                'id128',
            ],
            output: {
                banner: '#!/usr/bin/env node'
            }
        },
        emptyOutDir: true,
        outDir: 'dist'
    },
    optimizeDeps: {
        exclude: ['id128']
    }
})
