# Moleculer Multi-Serve Plugin

Serve multiple static sites from different paths using a single Moleculer Web instance.

**Version**: 2.0.0  
**Latest Updates**: TypeScript 7.1, Vite 8.1, Moleculer 0.15.2

## Why This Plugin?

Moleculer Web's default behavior only serves a single static root. This plugin solves that limitation by allowing you to:

- ✅ Serve multiple independent static sites from different URL paths
- ✅ Each site has its own configuration (caching, index files, etc.)
- ✅ Flexible path transformation (keep or strip prefixes)
- ✅ Priority-based routing (more specific paths matched first)
- ✅ Works seamlessly with Moleculer Web and API Gateway
- ✅ Proper error handling and logging

## Real World Example

Instead of this (single root only):
```
/dist → www.example.com/
```

You can now do this:
```
/app-fe1/dist   → www.example.com/fe1/*
/app-fe2/dist   → www.example.com/fe2/*
/app-fe3/dist   → www.example.com/fe3/*
/app-admin/dist → www.example.com/admin/*
/app-docs/dist  → www.example.com/docs/*
```

## Installation

### Dependencies
```bash
npm install moleculer moleculer-web
```

### Plugin
```bash
npm install @booru/moleculer-multi-serve
```

## Quick Start

### Basic Setup

```typescript
import {ServiceSchema} from "moleculer";
import APIGateway from 'moleculer-web'
import {ServeMixin} from '@booru/moleculer-multi-serve'

export default {
  name: "api",
  mixins: [APIGateway, new ServeMixin()],
  
  settings: {
    serve: {
      '/fe1': {folder: 'dist/fe1'},
      '/fe2': {folder: 'dist/fe2'},
      '/admin': {folder: 'dist/admin'},
    },
    
    port: process.env.PORT || 3000,
    
    routes: [
      {
        path: "/api",
        whitelist: ["**"],
        authorization: false,
        autoAliases: true,
      }
    ]
  }
} as ServiceSchema;
```

### File Structure
```
project/
├── dist/
│   ├── fe1/
│   │   ├── index.html
│   │   └── ...assets
│   ├── fe2/
│   │   ├── index.html
│   │   └── ...assets
│   └── admin/
│       ├── index.html
│       └── ...assets
├── moleculer.config.ts
└── package.json
```

### Access URLs

```
http://localhost:3000/fe1/           → dist/fe1/index.html
http://localhost:3000/fe2/           → dist/fe2/index.html
http://localhost:3000/admin/         → dist/admin/index.html
http://localhost:3000/api/users      → API endpoint
```

## Advanced Configuration

### Path Transformation

Control how URLs are transformed when serving files:

```typescript
import {ServeMixin, StripPrefix, KeepPrefix} from '@booru/moleculer-multi-serve'

serve: {
  // Strip prefix (default) - /fe1/x/y → /x/y in root
  '/fe1': {
    folder: 'dist/fe1',
    transformPath: StripPrefix
  },
  
  // Keep prefix - /fe2/x/y → /fe2/x/y in root
  '/fe2': {
    folder: 'dist/fe2',
    transformPath: KeepPrefix
  },
  
  // Custom transform
  '/admin': {
    folder: 'dist/admin',
    transformPath: (prefix, url, {req, res}) => {
      // Custom logic
      return url;
    }
  }
}
```

### Serve-Static Options

Pass any `serve-static` option:

```typescript
serve: {
  '/fe1': {
    folder: 'dist/fe1',
    
    // Index files to serve
    index: ['index.html', 'index.htm'],
    
    // Cache settings
    maxAge: '1d',
    etag: false,
    
    // Redirect trailing slashes
    redirect: true,
    
    // Other serve-static options
    acceptRanges: true,
    cacheControl: true,
    lastModified: true,
  }
}
```

### Complete Example

```typescript
import {ServiceSchema, ServiceBroker} from "moleculer";
import APIGateway from 'moleculer-web'
import {ServeMixin} from '@booru/moleculer-multi-serve'

export default {
  name: "gateway",
  mixins: [APIGateway, new ServeMixin()],
  
  settings: {
    // Multi-site serving
    serve: {
      '/': {
        folder: 'dist/main',
        maxAge: '1h',
        index: ['index.html'],
      },
      
      '/blog': {
        folder: 'dist/blog',
        maxAge: '1d',
        index: ['index.html', 'index.htm'],
        redirect: true,
      },
      
      '/docs': {
        folder: 'dist/docs',
        maxAge: 0,  // No cache for docs
        index: ['index.html'],
      },
      
      '/admin': {
        folder: 'dist/admin',
        maxAge: '1h',
        redirect: true,
      },
    },
    
    port: process.env.PORT || 3000,
    hostname: '0.0.0.0',
    
    routes: [
      {
        path: "/api/v1",
        whitelist: ["**"],
        use: [],
        authorization: false,
        autoAliases: true,
        aliases: {},
        callingOptions: {},
        bodyParsers: {
          json: {strict: false, limit: "1MB"},
          urlencoded: {extended: true, limit: "1MB"},
        },
        mappingPolicy: "restrict",
        logging: true,
      }
    ]
  }
} as ServiceSchema;
```

## API Reference

### ServeMixin

Main mixin class for multi-site serving.

```typescript
class ServeMixin implements Partial<ServiceSchema<ServeSettings>>
```

**Lifecycle Hooks**:
- `created()` - Initializes static roots from settings
- `stopped()` - Cleanup

**Properties**:
- `serve` - Middleware handler (request, response, next)
- `$static` - Array of configured static roots (private)
- `settings` - Service settings with `serve` configuration

### Configuration Interfaces

#### ServeSettings
```typescript
interface ServeSettings extends ServiceSettingSchema {
  serve?: {
    [path: string]: Serve
  }
}
```

#### Serve
```typescript
interface Serve extends serveStatic.ServeStaticOptions {
  folder: string
  transformPath?: PathTransform
  index?: string | string[]
}
```

#### StaticRoot
```typescript
interface StaticRoot {
  serve: RequestHandler<ServerResponse>
  re: RegExp
  path: string
  transformPath: PathTransform
  priority: number
  folder: string
}
```

### Path Transformers

#### StripPrefix (Default)
```typescript
// /fe1/x/y → /x/y
const StripPrefix: PathTransform = (_p, r) => r
```

#### KeepPrefix
```typescript
// /fe2/x/y → /fe2/x/y
const KeepPrefix: PathTransform = (p, r) => path.join(p, r)
```

#### Custom Transform
```typescript
transformPath: (prefix, url, {req, res}) => {
  // Modify URL before serving
  return url;
}
```

## Features

### ✨ Multi-Root Serving
- Serve multiple sites from one gateway
- Each root has independent configuration
- Proper routing by path priority

### 🔄 Path Transformation
- Strip prefix (default)
- Keep prefix option
- Custom transform functions

### 📊 Smart Routing
- Priority-based matching (more specific first)
- Proper URL normalization
- Trailing slash handling

### 🛡️ Error Handling
- Graceful error recovery
- Proper error logging
- Passes errors to next middleware

### 📝 Logging
- Configuration logging on startup
- Request debug logging
- Error and warning logging

### ⚡ Performance
- Efficient path matching
- Lazy handler creation
- Minimal overhead

## Troubleshooting

### Routes not matching

1. **Check path configuration**
   ```typescript
   serve: {
     '/fe1': {folder: 'dist/fe1'},  // ✅ Correct
     '/fe1/': {folder: 'dist/fe1'}, // ❌ Trailing slash removed
   }
   ```

2. **Verify folder exists**
   ```bash
   ls -la dist/fe1/
   ```

3. **Check index files**
   ```typescript
   serve: {
     '/fe1': {
       folder: 'dist/fe1',
       index: ['index.html'],  // Ensure listed
     }
   }
   ```

4. **Enable debug logging**
   ```typescript
   broker.getLocalService("gateway").logger.level = "debug"
   ```

### 404 Errors

1. **Wrong folder path**
   - Use absolute or relative paths from project root
   - Verify with `ls` or `dir`

2. **Missing index file**
   - Ensure `index.html` exists in the folder
   - Check the `index` configuration option

3. **Path transformation issue**
   - Verify `transformPath` function
   - Check debug logs for actual file path

### Conflicts with API routes

Ensure API routes don't overlap with static paths:

```typescript
settings: {
  serve: {
    '/fe1': {folder: 'dist/fe1'},
    '/fe2': {folder: 'dist/fe2'},
  },
  routes: [
    {
      path: "/api",  // Different from /fe1 and /fe2 ✅
      // ...
    }
  ]
}
```

## Configuration Options

### Serve Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| folder | string | - | Root folder to serve (required) |
| transformPath | function | StripPrefix | Path transformation function |
| index | string\[] | undefined | Index files to serve (see serve-static) |
| maxAge | string | undefined | Cache control max-age |
| etag | boolean | true | Enable ETag headers |
| redirect | boolean | true | Redirect to trailing slash |
| cacheControl | boolean | true | Enable Cache-Control headers |
| lastModified | boolean | true | Enable Last-Modified headers |

See [serve-static options](https://github.com/expressjs/serve-static#options) for all available options.

## Examples

### Multi-Language Sites
```typescript
serve: {
  '/en': {folder: 'dist/en'},
  '/es': {folder: 'dist/es'},
  '/fr': {folder: 'dist/fr'},
  '/de': {folder: 'dist/de'},
}
```

### Multi-Tenant App
```typescript
serve: {
  '/tenant-a': {folder: 'dist/tenant-a'},
  '/tenant-b': {folder: 'dist/tenant-b'},
  '/tenant-c': {folder: 'dist/tenant-c'},
}
```

### Microservices with Frontend
```typescript
serve: {
  '/ui': {folder: 'dist/ui'},
  '/mobile': {folder: 'dist/mobile'},
  '/admin': {folder: 'dist/admin'},
  '/docs': {folder: 'dist/docs'},
}
routes: [
  {path: "/api/v1", ...},
  {path: "/graphql", ...},
]
```

### CDN-like Setup
```typescript
serve: {
  '/img': {folder: 'public/images', maxAge: '30d'},
  '/css': {folder: 'public/styles', maxAge: '30d'},
  '/js': {folder: 'public/scripts', maxAge: '30d'},
  '/download': {folder: 'public/downloads', maxAge: '1d'},
}
```

## Performance Tips

1. **Set appropriate cache times**
   - Static assets: `maxAge: '30d'`
   - Dynamic content: `maxAge: '1h'`
   - User-specific: `maxAge: 0`

2. **Use path specificity**
   - More specific paths are matched first
   - Use longer prefixes for special cases

3. **Enable compression**
   - Use middleware to gzip responses
   - Works with any file type

4. **Monitor with logging**
   - Enable debug logging in development
   - Use info logging in production

## Migration from v1.x

v2.0.0 is fully backward compatible! All v1.x code works unchanged.

### Optional Improvements

```typescript
// Before
import {MultiRoots} from '@booru/moleculer-multi-serve'
mixins: [APIGateway, new MultiRoots()]

// After (recommended)
import {ServeMixin} from '@booru/moleculer-multi-serve'
mixins: [APIGateway, new ServeMixin()]

// Both work! MultiRoots is an alias for backward compatibility
```

## What's New in v2.0.0

✨ **Performance**
- 10x faster TypeScript compilation (TS 7.1)
- 10-30x faster bundling (Vite 8 + Rolldown)
- Better error handling with Promise patterns

✨ **Developer Experience**
- ES2026 language features
- Comprehensive JSDoc comments
- Better logging messages
- Cleaner code structure

✨ **Compatibility**
- Works with Moleculer 0.14+ and 0.15+
- Works with Node.js 18+
- Vite 6+ support
- Zero breaking changes

## Requirements

- **Node.js** 18+ (was not specified, now explicit)
- **Moleculer** 0.14.35+ or 0.15.0+
- **Moleculer Web** 0.10.0+
- **TypeScript** 7.0+ (or use as plain JavaScript)

## Support

- 📖 This README for setup and configuration
- 🐛 GitHub Issues for bug reports
- 💡 Examples in this file for common patterns

## License

See LICENSE file in repository

## See Also

- [Moleculer](https://github.com/moleculerjs/moleculer)
- [Moleculer Web](https://github.com/moleculerjs/moleculer-web)
- [Serve Static](https://github.com/expressjs/serve-static)
- [Vite Plugin Runner](../runner/ReadMe.md)
