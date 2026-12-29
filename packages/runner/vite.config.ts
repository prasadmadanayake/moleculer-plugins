import {defineConfig} from 'vite'
import {resolve} from 'path'
import {fileURLToPath} from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
    build: {
        lib: {
            entry: resolve(__dirname, 'src/main.ts'),
            name: 'VitePluginMoleculerRunner',
            formats: ['es', 'cjs']
        },
        rollupOptions:{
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
        minify: false
    },
    resolve: {alias: {"src": resolve(__dirname, 'src')}},
})
