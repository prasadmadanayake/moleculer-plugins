# Quick Start: Enable NPM Publishing

## 🎯 Goal
Configure GitHub Actions to publish v2.0.0 of both packages to npm.

## ⚡ 2 Steps Required

### Step 1: Configure Trusted Publisher for `@booru/moleculer-multi-serve`

**URL**: https://www.npmjs.com/settings/moleculer-multi-serve/publish-providers

1. Click **"Add trusted publisher"**
2. Select **"GitHub Actions"**
3. Enter:
   - Repository owner: `prasadmadanayake`
   - Repository: `moleculer-plugins`
   - Workflow file: `.github/workflows/release.yml`
4. Click **Save**

### Step 2: Configure Trusted Publisher for `@booru/vite-plugin-moleculer-runner`

**URL**: https://www.npmjs.com/settings/vite-plugin-moleculer-runner/publish-providers

1. Click **"Add trusted publisher"**
2. Select **"GitHub Actions"**
3. Enter:
   - Repository owner: `prasadmadanayake`
   - Repository: `moleculer-plugins`
   - Workflow file: `.github/workflows/release.yml`
4. Click **Save**

## ✅ Done!

After completing both steps, go to: https://github.com/prasadmadanayake/moleculer-plugins/releases

Create a release from tag `v2.0.0` with this description (use content from `RELEASE_NOTES_v2.0.0.md`), and the GitHub Actions workflow will automatically publish both packages to npm.

---

**Need more details?** See `NPM_PUBLISHING_SETUP.md`
