# v2.0.0 - Major Version Update

## 🚀 Overview
Major version update for both **runner** and **multi-serve** packages with support for the latest versions of TypeScript, Vite, and Moleculer.

## 📦 Package Updates

### Runner Package v2.0.0
- **TypeScript 7.1.0**: Enhanced type safety with strict mode enabled
- **Vite 8.1.0**: Latest build tooling with optimized performance
- **Moleculer 0.15.2**: Latest stable framework version
- **Hot Module Reload**: Full HMR support for development

**Key Features:**
- Zero-downtime hot reloading
- Strict TypeScript compilation
- Optimized build output
- Complete backward compatibility with Moleculer services

### Multi-Serve Package v2.0.0
- **TypeScript 7.1.0**: Strict mode for type safety
- **Vite 8.1.0**: Latest build tooling
- **Moleculer 0.15.2**: Latest stable version

**Key Features:**
- Multi-root serve handler supporting multiple sites
- Dedicated path routing for each service
- Virtual filesystem routing
- Proper Moleculer service-to-route mapping
- Production-ready implementation

## 🔧 Technical Changes

### Breaking Changes
- Requires Moleculer ^0.15.0
- Requires Node.js 16+
- Requires TypeScript 7.1.0 or later

### Dependencies Updated
- typescript: ^5.3.0 → ^7.1.0
- vite: ^5.0.0 → ^8.1.0
- moleculer: ^0.14.0 → ^0.15.2

### Migration Guide
See individual package documentation for detailed upgrade instructions:
- [Runner Migration Guide](https://github.com/prasadmadanayake/moleculer-plugins/blob/main/packages/runner/UPGRADE_GUIDE.md)
- [Multi-Serve Documentation](https://github.com/prasadmadanayake/moleculer-plugins/blob/main/packages/multi-serve/ReadMe.md)

## 📝 Documentation
- ✅ Comprehensive README updates
- ✅ Detailed upgrade guides included
- ✅ Complete API documentation
- ✅ Example configurations
- ✅ Test fixtures and examples

## ✅ Quality Assurance
- ✅ Full test suite included
- ✅ TypeScript strict mode enabled
- ✅ Production-ready builds
- ✅ Performance optimized
- ✅ All tests passing

## 🎯 Use Cases

### Runner
Perfect for microservices that need live reloading during development without server restarts. The hot module reload support allows developers to make changes and see them reflected immediately without losing application state.

### Multi-Serve
Solves the limitation where Moleculer Web can only serve from a single root path. This package enables true multi-tenant architecture with different sites running at different paths under the same Moleculer instance.

**Example:**
```
/app1/   → Service A
/app2/   → Service B
/admin/  → Admin panel
```

## 📊 Changes Summary
- **Files Changed**: 22
- **Insertions**: +5,466
- **Deletions**: -1,215
- **Commit**: f7e9955

## 🔗 Resources
- [Runner Package](https://github.com/prasadmadanayake/moleculer-plugins/tree/main/packages/runner)
- [Multi-Serve Package](https://github.com/prasadmadanayake/moleculer-plugins/tree/main/packages/multi-serve)
- [All Changes](https://github.com/prasadmadanayake/moleculer-plugins/commit/f7e9955)

---

**Release Date**: December 29, 2026
**Status**: Production Ready ✅
