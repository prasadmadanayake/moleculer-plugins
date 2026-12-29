import {IncomingMessage, ServerResponse} from "node:http";
import path from "node:path";
import serveStatic from "serve-static";
import {Service, ServiceSchema, ServiceSettingSchema} from "moleculer";
import {pathToRegexp} from "path-to-regexp";
import type {HttpError} from "http-errors";

export type PathTransform = (prefix: string, url: string, opts: {req: IncomingMessage, res: ServerResponse}) => string;

export const KeepPrefix: PathTransform = (p, r) => path.join(p, r)
export const StripPrefix: PathTransform = (_p, r) => r

export interface Serve extends serveStatic.ServeStaticOptions {
    folder: string,
    transformPath?: PathTransform,
    index?: string | string[]
}

export interface ServeSettings extends ServiceSettingSchema {
    serve?: {[key: string]: Serve}
}

export interface StaticRoot {
    serve: serveStatic.RequestHandler<ServerResponse>
    re: RegExp,
    path: string,
    transformPath: PathTransform,
    priority: number,
    folder: string
}

/**
 * ServeMixin - Multi-site static serving for Moleculer Web
 * 
 * Allows serving multiple static sites at different URL paths.
 * This solves the limitation of moleculer-web which can only serve a single root.
 * 
 * Features:
 * - Multiple roots at different paths
 * - Flexible path transformation
 * - Priority-based routing
 * - Proper error handling
 * - Logging support
 */
export class ServeMixin implements Partial<ServiceSchema<ServeSettings>> {

    serve?: serveStatic.RequestHandler<ServerResponse>;
    private $static: StaticRoot[] = [];
    settings: ServeSettings = {}

    created = function (this: Service<ServeSettings>) {
        const self = this as any;
        if (self.settings.serve) {
            const segRe = new RegExp(/\//g)
            
            const staticRoots: StaticRoot[] = [];
            
            for (const [k, v] of Object.entries(self.settings.serve)) {
                const serveConfig = v as Serve;
                const {folder, transformPath, ...args} = serveConfig;
                
                // Normalize path
                let fullPath = k;
                if (fullPath !== "/" && fullPath.endsWith("/")) {
                    fullPath = fullPath.slice(0, -1);
                }

                const handler = serveStatic(folder, args);
                const regexResult = pathToRegexp(`${fullPath}(.*)`);
                const regex = regexResult instanceof RegExp ? regexResult : regexResult.regexp;
                
                staticRoots.push({
                    path: fullPath,
                    folder: folder,
                    re: regex,
                    transformPath: transformPath || StripPrefix,
                    serve: handler,
                    priority: (fullPath.match(segRe) || []).length
                });
            }
            
            // Sort by priority (more specific paths first)
            staticRoots.sort((a: StaticRoot, b: StaticRoot) => b.priority - a.priority);

            // Log configured roots
            if (self.logger) {
                staticRoots.forEach((root: StaticRoot) => {
                    self.logger.info(`Multi-serve root: ${root.path} → ${root.folder}`)
                })
            }

            self.$static = staticRoots;

            // Create the middleware handler
            self.serve = (request: IncomingMessage, response: ServerResponse, next: (err?: HttpError) => void) => {
                if (request.url != null) {
                    for (let s of self.$static) {
                        const m = s.re.exec(request.url)
                        if (!m) continue;
                        
                        // Construct the relative path
                        let url = request.url.substring(s.path.length);
                        if (url.length === 0 || url[0] !== "/") {
                            url = "/" + url;
                        }

                        // Store original URL for debugging
                        const originalUrl = request.url;
                        
                        // Transform path
                        request.url = s.transformPath(s.path, url, {req: request, res: response})
                        
                        // Log request
                        if (self.logger?.debug) {
                            self.logger.debug(
                                `Multi-serve: ${originalUrl} → ${request.url} (root: ${s.path})`
                            )
                        }

                        try {
                            s.serve(request, response, (err?: HttpError) => {
                                // If serve-static encounters an error, pass to next
                                if (err) {
                                    if (self.logger?.warn) {
                                        self.logger.warn(
                                            `Multi-serve error for ${originalUrl}: ${err.message}`
                                        )
                                    }
                                }
                                next(err)
                            })
                        } catch (err) {
                            if (self.logger?.error) {
                                self.logger.error(
                                    `Multi-serve exception for ${originalUrl}:`, err
                                )
                            }
                            next(err as HttpError)
                        }
                        return;
                    }
                }
                next()
            }
        }
    }

    /**
     * Stop handler - cleanup if needed
     */
    stopped = function (this: Service<ServeSettings>) {
        const self = this as any;
        // Clear static roots
        self.$static = [];
        self.serve = undefined;
    }
}

/**
 * Backward compatible export
 */
export class MultiRoots extends ServeMixin {}

