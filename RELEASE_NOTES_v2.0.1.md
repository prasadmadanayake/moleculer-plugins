# Release Notes v2.0.1

**Release Date**: December 29, 2026

## Overview
Version 2.0.1 addresses critical build configuration issues and ensures full compatibility with the latest versions of Moleculer, TypeScript 7, and Vite 8.

## Changes

### Build Configuration Fixes
- **Vite Configuration** (`vite.config.ts`)
  - Added proper `lib.formats` specification for consistent module output
  - Added `lib.fileName` callback for better control over output file names
  - Improved configuration to prevent vite-plugin-dts errors

- **TypeScript Configuration** (`tsconfig.json`)
  - Added `declaration: true` to enable TypeScript declaration file generation
  - Added `declarationDir: "dist"` to output .d.ts files to dist folder
  - Ensures proper type export for TypeScript consumers

### Packages Updated

#### @booru/vite-plugin-moleculer-runner@2.0.1
- ✅ Build succeeds with TypeScript 7
- ✅ Vite 8 compatibility verified
- ✅ TypeScript declaration files (.d.ts) generated
- ✅ Hot reload support with latest Vite
- Outputs: main.mjs (ES modules), main.cjs (CommonJS), main.d.ts (Types)

#### @booru/moleculer-multi-serve@2.0.1
- ✅ Multi-site static serving for Moleculer Web
- ✅ Full TypeScript support with declarations
- ✅ Latest moleculer-web compatibility
- Outputs: main.mjs (ES modules), main.cjs (CommonJS), main.d.ts (Types)

## Compatibility Matrix

| Dependency | Version | Status |
|------------|---------|--------|
| Moleculer | ^0.14.35 \|\| ^0.15.0 | ✅ Supported |
| TypeScript | ^7.1.0 | ✅ Supported |
| Vite | ^6.0.0 \|\| ^7.0.0 \|\| ^8.0.0 | ✅ Supported |
| Node.js | ^18.0.0 \|\| >=20.0.0 | ✅ Supported |

## Build Output

### Runner Package
```
dist/main.mjs            1,887.11 kB (ES Module)
dist/main.cjs            1,886.68 kB (CommonJS)
dist/main.d.ts           1.11 kB    (TypeScript Declarations)
```

### Multi-Serve Package
```
dist/main.mjs            2.78 kB    (ES Module)
dist/main.cjs            4.02 kB    (CommonJS)
dist/main.d.ts           1.66 kB    (TypeScript Declarations)
```

## Installation

Install the latest packages:

```bash
npm install @booru/vite-plugin-moleculer-runner@2.0.1
npm install @booru/moleculer-multi-serve@2.0.1
```

Or update from earlier versions:

```bash
npm update @booru/vite-plugin-moleculer-runner
npm update @booru/moleculer-multi-serve
```

## Breaking Changes

**None** - This is a patch release with build configuration improvements only.

## Migration Guide

No action required. Version 2.0.1 is a drop-in replacement for 2.0.0.

## Known Issues

### Import.meta Warning (Non-blocking)
The vite-plugin-moleculer-runner package may show EMPTY_IMPORT_META warnings when building with CommonJS output format. This is expected and does not affect functionality, as `import.meta.url` is properly handled during the build process.

## Development Notes

### Local Testing
```bash
npm run build      # Build both packages
npm run dev        # Start development mode
npm run type-check # Verify TypeScript
```

### Publishing
```bash
npm run release    # Publish packages to npm (requires 2FA OTP)
```

The release command will prompt for npm 2FA authentication. Alternatively, use GitHub Actions with OIDC-based trusted publishing for automated releases.

## Support

For issues or questions:
- Repository: https://github.com/prasadmadanayake/moleculer-plugins
- Issues: https://github.com/prasadmadanayake/moleculer-plugins/issues

## Changelog

### @booru/vite-plugin-moleculer-runner
- Fixed Vite and TypeScript configuration to properly generate type declarations
- Ensured compatibility with TypeScript 7
- Improved hot reload stability with latest Vite versions

### @booru/moleculer-multi-serve
- Fixed TypeScript declaration generation
- Improved type safety for consumers
- Enhanced compatibility with latest Moleculer Web

---

**Git Commit**: c03746c  
**Git Tag**: v2.0.1  
**Release Type**: Patch
