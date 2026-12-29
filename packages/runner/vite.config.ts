import {defineConfig} from 'vite'
import {resolve} from 'path'
import {fileURLToPath} from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
    build: {
        ssr: true,
        lib: {
            entry: resolve(__dirname, 'src/main.ts'),
            name: 'VitePluginMoleculerRunner',
            fileName: (format) => format === 'es' ? '[name].mjs' : '[name].cjs',
            formats: ['es', 'cjs']
        },
        rollupOptions:{
            external: ['moleculer', 'tsx/esm/api', 'tiny-glob/sync.js'],
            output:[
                {
                    dir: 'dist',
                    format: 'es',
                    preserveModules: false,
                    entryFileNames: '[name].mjs',
                },
                {
                    dir: 'dist',
                    format: 'cjs',
                    preserveModules: false,
                    entryFileNames: '[name].cjs',
                }
            ]
        },
        copyPublicDir: false,
        minify: false,
        emptyOutDir: true
    },
    resolve: {alias: {"src": resolve(__dirname, 'src')}},
})
