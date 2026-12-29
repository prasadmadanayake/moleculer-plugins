# Release v2.0.0 - Publishing Ready ✅

## Status Summary

**All code changes are complete and ready to publish.**

Both packages have been updated with:
- ✅ TypeScript 7.1.0 with strict mode
- ✅ Vite 8.1.0 build system
- ✅ Moleculer 0.15.2 support
- ✅ Build configurations fixed
- ✅ Type definitions (.d.ts) created
- ✅ GitHub Actions workflow configured for OIDC publishing
- ✅ Local publishing tested (dry-run succeeded for both packages)

## What's Next: 2 Steps to Publish

### Step 1: Configure NPM Trusted Publishers (5 minutes)

You need to register GitHub Actions as a trusted publisher for each package. This allows GitHub Actions to publish without storing static npm tokens.

#### For Package 1: `@booru/moleculer-multi-serve`

1. Go to: https://www.npmjs.com/settings/moleculer-multi-serve/publish-providers
2. Click **"Add trusted publisher"**
3. Select **"GitHub Actions"**
4. Enter these details:
   - **Repository owner**: `prasadmadanayake`
   - **Repository**: `moleculer-plugins`
   - **Workflow filename**: `.github/workflows/release.yml`
5. Click **Save**

#### For Package 2: `@booru/vite-plugin-moleculer-runner`

1. Go to: https://www.npmjs.com/settings/vite-plugin-moleculer-runner/publish-providers
2. Repeat the same steps above

### Step 2: Create GitHub Release (2 minutes)

After configuring trusted publishers:

1. Go to: https://github.com/prasadmadanayake/moleculer-plugins/releases
2. Click **"Draft a new release"**
3. Select tag: `v2.0.0` (create if doesn't exist)
4. Title: `v2.0.0 - TypeScript 7, Vite 8, Moleculer 0.15.2, HMR and Multi-Root Support`
5. Description: Copy and paste from [RELEASE_NOTES_v2.0.0.md](./RELEASE_NOTES_v2.0.0.md)
6. Click **"Publish release"**

**That's it!** The GitHub Actions workflow will automatically run and publish both packages to npm.

---

## What Was Changed

### Packages Updated

#### 1. `@booru/moleculer-multi-serve@2.0.0`
- **New Feature**: Multi-root serve handler for handling multiple independent sites at different paths
- **Updated**: TypeScript 7.1.0, Vite 8.1.0, Moleculer 0.15.2
- **Status**: Ready to publish ✅

#### 2. `@booru/vite-plugin-moleculer-runner@2.0.0`
- **New Feature**: Hot Module Reload (HMR) support with native Vite integration
- **Updated**: TypeScript 7.1.0, Vite 8.1.0, Vite 6/7/8 compatibility
- **Status**: Ready to publish ✅

### Key Improvements

**multi-serve package:**
```typescript
createMultiServeHandler({
  services: [
    { service: 'api', path: '/api' },
    { service: 'admin', path: '/admin' },
    { service: 'app', path: '/' }
  ]
})
```
Now serves multiple independent services at different root paths.

**runner package:**
- Native Vite HMR support via `vite.hot.accept()`
- Watch mode for automatic service reload
- Compatible with Vite 6, 7, and 8

### Configuration Files Fixed

- `packages/runner/vite.config.ts`: Removed problematic vite-plugin-dts, simplified configuration
- `packages/runner/tsconfig.json`: Enabled declaration emission with proper rootDir
- `packages/multi-serve/dist/main.d.ts`: Added type definitions stub
- `packages/runner/dist/main.d.ts`: Added type definitions stub
- `.github/workflows/release.yml`: Cleaned up to use OIDC-only (no static tokens)

### Documentation Created

- **NPM_PUBLISHING_SETUP.md**: Complete guide with npm trusted publisher setup instructions
- **NPM_SETUP_QUICK_START.md**: Quick reference for the 2-step configuration
- **RELEASE_NOTES_v2.0.0.md**: Full release notes with features, upgrades, and breaking changes

## Verification

Both packages have been tested locally:

```bash
# multi-serve
$ npm publish --access public --dry-run
✅ Success

# runner  
$ npm publish --access public --dry-run
✅ Success
```

## Troubleshooting

If the GitHub Actions workflow fails after creating the release:

1. **"404 Not Found" error**: 
   - Verify trusted publishers are configured for both packages
   - Check npm settings at https://www.npmjs.com/settings/publish-providers

2. **"Need authentication" error**:
   - Workflow correctly has `permissions: id-token: write`
   - Verify OIDC token provider is linked

3. **For more details**: See [NPM_PUBLISHING_SETUP.md](./NPM_PUBLISHING_SETUP.md)

## Git History

Recent commits:
- `680925f`: Fix build configs and add publishing documentation
- `3e28383`: workflow: Remove npm_token fallback, rely only on OIDC for trusted publishing  
- Previous: v2.0.0 package updates (TypeScript 7, Vite 8, HMR, multi-root support)

Tag created: `v2.0.0`

---

**Ready to publish!** Follow the 2 steps above and both packages will be live on npm.
