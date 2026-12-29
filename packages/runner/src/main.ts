import {HmrContext, ModuleNode, Plugin, ViteDevServer} from 'vite'
import {createRequire} from "node:module";
import {pathToFileURL} from "node:url";
import {register} from "tsx/esm/api";
import {join, dirname} from 'path'
import {Middleware, ServiceBroker} from 'moleculer'
import glob from "tiny-glob/sync.js";

export interface Options {
    env: boolean,
    hot: boolean
    repl: boolean
    config: string,
    files: string,
    tsconfig: string,
    middleware: (server: ViteDevServer) => Middleware[]
    esm: boolean,
    hotReloadDelay: number
}

export const defaultOpts: Options = {
    env: true,
    hot: true,
    esm: true,
    repl: true,
    config: "moleculer.config.ts",
    tsconfig: '',
    files: "**/*.service.ts",
    middleware: (server) => ([]),
    hotReloadDelay: 50
}


export interface MoleculerDevServer extends ViteDevServer {
    broker?: ServiceBroker
}


class MolRunner implements Partial<Plugin> {
    name: string = "mol_runner"
    apply: 'serve' | 'build' = "serve"
    private static options: Options = defaultOpts
    private static runner: any & { broker?: ServiceBroker };
    private static hotReloadQueue: Set<string> = new Set();
    private static hotReloadTimer: NodeJS.Timeout | null = null;

    async init(opts: Partial<Options> = {}): Promise<Plugin> {
        MolRunner.options = {...MolRunner.options, ...opts}
        register();
        const require = createRequire(import.meta.url);
        const dir = require.resolve('moleculer')
        const path = join(dirname(dir), 'src', 'runner-esm.mjs')
        const {default: Runner} = await import(pathToFileURL(path).href)
        MolRunner.runner = new Runner();
        return this as Plugin;
    }

    async buildEnd(error?: Error) {
        if (MolRunner.runner?.broker) {
            await MolRunner.runner.broker.stop();
        }
    }

    async configureServer(server: ViteDevServer) {
        if (MolRunner.runner.broker) {
            await MolRunner.runner.restartBroker()
        } else {
            let args = [];
            if (MolRunner.options.env) args.push("--env");
            if (MolRunner.options.repl) args.push("--repl");
            ServiceBroker.defaultOptions.middlewares = MolRunner.options.middleware(server)
            args.push("--config", MolRunner.options.config)
            await MolRunner.runner.start([...process.argv.slice(0, 2), ...args])
        }

        return async () => {
            const files = glob(MolRunner.options.files, {absolute: true});
            let mods = files.map(async f => {
                let ref = await server.moduleGraph.getModuleByUrl(f, true)
                if (ref)
                    server.moduleGraph.invalidateModule(ref)
                const mod = await server.ssrLoadModule(f)
                const s = MolRunner.runner.broker.createService(mod.default)
                s.__filename = f;
            })
            await Promise.all(mods)
        }
    }

    async handleHotUpdate({file, server, modules, timestamp, ...args}: HmrContext) {
        let items: string[] = []
        items = MolRunner.findRecursively(modules, items, "service.ts")

        if (items.length === 0) {
            return modules;
        }

        // Queue hot reload with debouncing for rapid changes
        for (const item of items) {
            MolRunner.hotReloadQueue.add(item);
        }

        // Clear existing timer
        if (MolRunner.hotReloadTimer) {
            clearTimeout(MolRunner.hotReloadTimer);
        }

        // Debounce hot reload
        MolRunner.hotReloadTimer = setTimeout(async () => {
            const queuedItems = Array.from(MolRunner.hotReloadQueue);
            MolRunner.hotReloadQueue.clear();
            MolRunner.hotReloadTimer = null;

            await this.performHotReload(server, queuedItems);
        }, MolRunner.options.hotReloadDelay);

        return modules;
    }

    private async performHotReload(server: ViteDevServer, items: string[]) {
        let services = MolRunner.runner.broker?.services || []
        const current = items.reduce((acc: any[], cur: string) => {
            const svc: any = services.find((x: any) => x.__filename === cur);
            if (svc) return [...acc, svc]
            return acc;
        }, [] as any[])

        if (current.length > 0 || items.length > 0) {
            MolRunner.runner.broker?.logger?.warn?.(`Hot Reload detected ${items.length} service file(s). Reloading ${current.length} service(s)...`)
        }

        // Destroy existing services
        const dest = current.map(async (o: any) => {
            try {
                await MolRunner.runner.broker?.destroyService(o)
            } catch (err) {
                MolRunner.runner.broker?.logger?.error?.(`Error destroying service: ${err}`)
            }
        })
        await Promise.all(dest)

        // Create new services
        const create = [...new Set(items)].map(async (o: string) => {
            try {
                let mod: ModuleNode | undefined = await server.moduleGraph.getModuleByUrl(o, true)
                if (mod) {
                    server.moduleGraph.invalidateModule(mod)
                }
                let mod2 = await server.ssrLoadModule(o)
                const s = MolRunner.runner.broker?.createService?.(mod2.default)
                if (s) {
                    s.__filename = o;
                }
                MolRunner.runner.broker?.logger?.info?.(`Service reloaded: ${o}`)
                return true;
            } catch (err) {
                MolRunner.runner.broker?.logger?.error?.(`Error loading service ${o}: ${err}`)
                return false;
            }
        })
        
        const results = await Promise.allSettled(create);
        const successful = results.filter(r => r.status === 'fulfilled' && r.value === true).length;
        MolRunner.runner.broker?.logger?.info?.(`Hot reload complete: ${successful}/${items.length} services reloaded`)
    }

    private static findRecursively(set: Array<ModuleNode> | Set<ModuleNode>, files: string[], suffix: string): string[] {
        for (let key of set) {
            if (key.file && key.file.endsWith(suffix)) {
                files.push(key.file)
            } else if (key.importers && key.importers.size > 0) {
                files = [...files, ...MolRunner.findRecursively(key.importers, files, suffix)];
            }
        }
        return files
    }
}

export const MoleculerRunner = new MolRunner()

