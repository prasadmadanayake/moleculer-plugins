import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { test } from "node:test";
import { createServer } from "vite";
import { MoleculerRunner } from "../dist/main.mjs";

test("loads a TypeScript configuration and reloads a TypeScript service", async () => {
    const root = fileURLToPath(new URL("./fixtures", import.meta.url));
    const previousCwd = process.cwd();
    process.chdir(root);
    globalThis.runnerStarts = 0;
    let server;

    try {
        const plugin = await MoleculerRunner.init({ env: false, repl: false });
        server = await createServer({
            root,
            configFile: false,
            logLevel: "silent",
            plugins: [plugin],
            server: { host: "127.0.0.1", port: 0 },
        });
        await server.listen();

        const waitForStarts = async (count) => {
            for (let attempt = 0; attempt < 100 && globalThis.runnerStarts < count; attempt++) {
                await new Promise(resolve => setTimeout(resolve, 20));
            }
            assert.equal(globalThis.runnerStarts, count);
        };
        await waitForStarts(1);

        const file = join(root, "probe.service.ts");
        const module = await server.moduleGraph.getModuleByUrl(file, true);
        assert.ok(module, "service is present in the Vite module graph");
        await plugin.handleHotUpdate({ file, server, modules: [module], timestamp: Date.now() });
        await waitForStarts(2);
    } finally {
        await server?.close();
        process.chdir(previousCwd);
        delete globalThis.runnerStarts;
    }
});
