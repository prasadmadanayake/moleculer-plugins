import {defineConfig, Plugin} from 'vite'
import dts from 'vite-plugin-dts'
import {resolve} from 'path'
import {fileURLToPath} from 'url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
    plugins: [
        dts()
    ],
    build: {
        ssr: true,
        target: 'ES2026',
        lib: {
            entry: [
                resolve(__dirname, 'src/main.ts'),
            ]
        },
        rollupOptions:{
            output:[
                {
                    dir: 'dist',
                    format: 'es',
                    preserveModules: false,
                    entryFileNames: '[name].mjs',
                }
            ]
        },
        copyPublicDir: false,
        minify: false
    },
    resolve: {alias: {"src": resolve(__dirname, 'src')}},
})
