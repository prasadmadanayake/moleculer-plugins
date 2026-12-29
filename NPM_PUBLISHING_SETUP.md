# NPM Publishing Setup Guide

This document explains how to set up trusted publishing for the moleculer-plugins monorepo packages.

## Current Status

- ✅ Packages exist on npm: `@booru/moleculer-multi-serve@2.0.0` and `@booru/vite-plugin-moleculer-runner@2.0.0`
- ✅ You are owner of `@booru` organization on npm
- ⏳ **PENDING**: Configure OIDC trusted publishers on npm side

## GitHub Actions Workflow

The workflow is configured to use **OIDC (OpenID Connect) with trusted publishing**:

**File**: `.github/workflows/release.yml`

**Triggers**: When a GitHub release is published

**What it does**:
1. Checks out the repository
2. Sets up Node.js with npm registry credentials
3. Runs `npm ci` to install dependencies
4. Runs `npm run release` → `turbo run publish-pkg` → `npm publish --access public`

**Authentication**: Uses GitHub Actions OIDC tokens (no static npm tokens stored in secrets)

## Setup Instructions

### Step 1: Configure Trusted Publishers on npm

You need to register GitHub Actions as a trusted publisher for each package:

#### For `@booru/moleculer-multi-serve`:

1. Go to: https://www.npmjs.com/settings/moleculer-multi-serve/publish-providers
   - Or navigate: npm Settings → Packages → moleculer-multi-serve → Publishing access
2. Click **"Configure trusted publishing"** or **"Add trusted publisher"**
3. Select **GitHub Actions**
4. Fill in:
   - **Repository owner**: `prasadmadanayake`
   - **Repository name**: `moleculer-plugins`
   - **Workflow filename**: `.github/workflows/release.yml`
   - **Environment name**: (leave blank or enter "default")
5. Click **Save**

#### For `@booru/vite-plugin-moleculer-runner`:

1. Go to: https://www.npmjs.com/settings/vite-plugin-moleculer-runner/publish-providers
2. Repeat the same steps above

### Step 2: Verify Setup

After configuring trusted publishers:

1. Create or update the v2.0.0 release tag in GitHub (if not already created):
   ```bash
   git tag -a v2.0.0 -m "Release v2.0.0: TypeScript 7, Vite 8, Moleculer 0.15.2, HMR and multi-root serve support"
   git push origin v2.0.0
   ```

2. Create a GitHub release from the tag at: https://github.com/prasadmadanayake/moleculer-plugins/releases
   - Use the content from `RELEASE_NOTES_v2.0.0.md` as the release description

3. The workflow will automatically trigger and publish both packages

### Step 3: Monitor the Workflow

- Go to: https://github.com/prasadmadanayake/moleculer-plugins/actions/workflows/release.yml
- Watch the workflow run
- If it succeeds, both packages will be published to npm with v2.0.0

## Troubleshooting

### "404 Not Found" Error

This means:
- Trusted publisher is NOT configured for the package
- Or the GitHub Actions OIDC configuration is incomplete

**Solution**: Complete Step 1 above for each package

### "Need Authentication" Error

This would mean:
- The OIDC token was not generated properly
- Or the npm registry-url is misconfigured

**Solution**: Verify that:
- `actions/setup-node@v4` has `registry-url: 'https://registry.npmjs.org'`
- `actions/setup-node@v4` has `scope: '@booru'`
- Workflow has `permissions: id-token: write`

### Manual Testing (Local)

To test publishing locally:

```bash
npm login  # Log in with your npm account
cd packages/multi-serve
npm publish --access public --dry-run
npm publish --access public  # For real publishing
```

## References

- [npm Trusted Publishing Docs](https://docs.npmjs.com/using-npm/publishing-packages-and-accessing-registries)
- [GitHub OIDC Token Provider](https://docs.github.com/en/actions/deployment/security-hardening-your-deployments/using-openid-connect-with-your-actions)
- [npm Trusted Publishing Setup](https://docs.npmjs.com/creating-and-viewing-access-tokens)

## Package Details

### @booru/moleculer-multi-serve@2.0.0
- **Description**: Multi-root serve handler for Moleculer Web
- **Main Features**: 
  - Serve multiple static roots using different paths
  - Support for Moleculer 0.15.2
  - TypeScript 7 support
  - Vite 8 build system
- **Registry URL**: https://www.npmjs.com/package/@booru/moleculer-multi-serve
- **Trusted Publisher Setting**: https://www.npmjs.com/settings/moleculer-multi-serve/publish-providers

### @booru/vite-plugin-moleculer-runner@2.0.0
- **Description**: Vite plugin for Moleculer service runner with hot reload
- **Main Features**:
  - Hot Module Reload (HMR) support
  - Vite 8 integration
  - Support for Vite 6, 7, 8
  - TypeScript 7 support
- **Registry URL**: https://www.npmjs.com/package/@booru/vite-plugin-moleculer-runner
- **Trusted Publisher Setting**: https://www.npmjs.com/settings/vite-plugin-moleculer-runner/publish-providers
