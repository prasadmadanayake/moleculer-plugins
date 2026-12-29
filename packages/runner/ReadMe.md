# Vite Plugin for moleculer-esm-runner

## Why
- This is created as a quick solution for problems I encountered during setting up `esm typescript moleculer project`. This was a quick and dirty solution which I later refined as a node module.

## What is this?
- This is a plugin to easily run [moleculer](https://github.com/moleculerjs/moleculer) applications using moleculer-runner.
  - for further information check https://github.com/moleculerjs/moleculer repository 
- This wraps around moleculer esm runner and uses `ViteDevServer` HMR to easily reload services with hot reload support.

## What's New (v2.0.0)

### ✨ Major Updates
- **TypeScript 7.1** - Latest TypeScript with 10x faster builds, improved watch mode, and experimental WebAssembly support
- **Vite 8.1** - Latest Vite with Rolldown bundler (up to 10-30x faster builds), better dev server, and Vite Devtools
- **Moleculer 0.15.2** - Latest stable Moleculer version with improved performance and Node 20+ support
- **Enhanced Hot Reload** - Debounced HMR with better error handling and logging
- **ES2026 Support** - Modern JavaScript features and optimizations

### 🚀 Performance Improvements
- Incremental TypeScript compilation (TS 7.1)
- Parallel type-checking and building (TS 7.1 --checkers flag support)
- Rolldown-powered bundling for 10-30x faster builds
- Optimized module invalidation during hot reload
- Debounced hot reload queue to handle rapid changes

### 🔧 Hot Reload Enhancements
- Configurable `hotReloadDelay` option (default: 50ms)
- Better error handling and recovery during service reload
- Improved logging for reload operations
- Graceful cleanup on service destroy errors
- Support for concurrent service updates

## Installation & Setup

### 1. Create a new Vite + TypeScript project
```bash
npx create-vite@latest my-moleculer-app --template vanilla
cd my-moleculer-app
npm install
```

### 2. Install the runner and dependencies
```bash
npm install -D @booru/vite-plugin-moleculer-runner
npm install moleculer moleculer-repl
npm install -D dotenv
```

### 3. Configure Vite (vite.config.ts)
```typescript
import { defineConfig } from 'vite'
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import { MoleculerRunner } from '@booru/vite-plugin-moleculer-runner'
import glob from 'glob'

const __dirname = fileURLToPath(new URL('.', import.meta.url))

export default defineConfig({
    plugins: [
        MoleculerRunner.init({
            hot: true,
            repl: true,
            hotReloadDelay: 50 // ms to debounce rapid file changes
        })
    ],
    build: {
        ssr: true,
        target: 'ES2026',
        lib: {
            entry: [
                ...glob.sync("**/*.service.ts", { absolute: false, cwd: '.' }).map(o => resolve(__dirname, o)),
                resolve(__dirname, 'moleculer.config.ts')
            ]
        },
        rollupOptions: {
            output: [
                {
                    dir: 'dist',
                    format: 'es',
                    preserveModules: false,
                    entryFileNames: '[name].mjs',
                }
            ]
        },
        copyPublicDir: false
    },
    resolve: { alias: { "src": resolve(__dirname, 'src/') } },
})
```

### 4. Update TypeScript Config (tsconfig.json)
```json
{
  "compilerOptions": {
    "target": "ES2026",
    "useDefineForClassFields": true,
    "module": "ESNext",
    "lib": ["ES2026"],
    "skipLibCheck": true,

    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,

    "esModuleInterop": true,
    "strict": true,
    "noUnusedLocals": false,
    "noUnusedParameters": false,
    "noFallthroughCasesInSwitch": true,
    
    "incremental": true,
    "tsBuildInfoFile": ".tsbuildinfo"
  },
  "include": ["**.ts"],
  "exclude": ["node_modules"]
}
```

### 5. Add npm scripts to package.json
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc && vite build",
    "preview": "vite preview",
    "type-check": "tsc --noEmit",
    "type-check:watch": "tsc --noEmit --watch"
  }
}
```

## Usage

### Development
```bash
npm run dev
```

This starts the Vite dev server with hot reload enabled. When you modify a `.service.ts` file, the service will be automatically reloaded without restarting the entire broker.

### Production Build
```bash
npm run build
```

This compiles TypeScript and bundles with Vite + Rolldown for optimal performance.

### Type Checking
```bash
npm run type-check
npm run type-check:watch
```

TypeScript 7.1 supports parallel checking with the `--checkers` flag for faster feedback.

## Configuration Options

```typescript
interface Options {
    env: boolean,           // Load .env files (default: true)
    hot: boolean,          // Enable hot reload (default: true)
    repl: boolean,         // Enable REPL (default: true)
    config: string,        // Moleculer config file (default: "moleculer.config.ts")
    files: string,         // Service glob pattern (default: "**/*.service.ts")
    tsconfig: string,      // TypeScript config override (default: '')
    middleware: (server: ViteDevServer) => Middleware[],  // Custom middleware
    esm: boolean,          // ESM mode (default: true)
    hotReloadDelay: number // HMR debounce delay in ms (default: 50)
}
```

## Example Project Structure

```
my-moleculer-app/
├── moleculer.config.ts
├── services/
│   ├── greeter.service.ts
│   └── math.service.ts
├── vite.config.ts
├── tsconfig.json
├── package.json
└── .env
```

## Performance Tips

1. **TypeScript 7.1** - Enables faster rebuilds with native code compilation
   - Use `tsc --watch` in parallel with `vite` for real-time type checking
   - For large projects, TypeScript 7.1 supports `--checkers` for parallel type-checking

2. **Hot Reload** - Adjust `hotReloadDelay` based on your needs
   - Lower values = faster feedback but more rebuilds
   - Higher values = batched updates but slightly delayed

3. **Watch Mode** - Use TypeScript's incremental mode (enabled by default)
   - Keeps `.tsbuildinfo` file for faster builds

4. **Rolldown Bundler** - Vite 8+ uses Rolldown for 10-30x faster builds

## Troubleshooting

### Hot reload not working
- Check that service files end with `.service.ts`
- Verify `hot: true` in plugin options
- Check browser console and terminal for errors

### Type errors after update
- Run `npm run type-check` to validate TypeScript
- Ensure `tsconfig.json` has `strict: true`

### Build issues
- Clear `dist/` and `.tsbuildinfo` files
- Run `npm install` to ensure all dependencies are installed
- Try `npm run build -- --force` to force a rebuild

## Requirements

- Node.js 18+
- Vite 6.0+
- TypeScript 7.0+
- Moleculer 0.14.35+
