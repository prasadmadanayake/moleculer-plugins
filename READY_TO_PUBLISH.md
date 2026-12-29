# Ready to Publish v2.0.0

All code fixes have been completed and pushed to the main branch. The packages are now ready for publishing.

## What Was Fixed

### TypeScript Declaration Files
- Fixed TypeScript configuration to properly generate `.d.ts` files
- Updated build script order: `vite build` runs first, then `tsc` generates declarations
- Both packages now correctly generate `dist/main.d.ts` for type safety

### Build Configuration
- Fixed `tsconfig.json` in both packages to set `rootDir: "src"` for proper declaration output
- Removed problematic `noEmit` setting that was preventing output
- Changed package.json build scripts to generate declarations after vite build

### GitHub Actions Workflow
- Added `workflow_dispatch` trigger to allow manual runs
- Configured OIDC with npm for trusted publishing (no token required after first validation)
- Workflow now attempts publishing with available credentials

## How to Publish

### Option 1: Using GitHub Actions with OIDC (Recommended for Future Publishes)

1. First publish requires an npm token to bypass 2FA:
   - Generate npm token locally: `npm token create` (follow prompts for password + 2FA)
   - Add to GitHub repo secrets: https://github.com/prasadmadanayake/moleculer-plugins/settings/secrets/actions
     - Secret name: `NPM_TOKEN`
     - Value: Your generated token
   - **After first successful publish**, OIDC validation completes and tokens are optional

2. Trigger the workflow:
   - Go to: https://github.com/prasadmadanayake/moleculer-plugins/actions/workflows/release.yml
   - Click "Run workflow" dropdown
   - Select "main" branch
   - Click "Run workflow"
   - Wait for completion

### Option 2: Manual Publishing from Command Line

If you prefer to publish locally:

```bash
cd packages/multi-serve
npm publish --access public

cd ../runner
npm publish --access public
```

Note: Requires 2FA code when prompted.

## Current Status

✅ All code fixes deployed to main  
✅ Build configurations corrected  
✅ GitHub Actions workflow ready  
✅ Both packages build successfully locally  
✅ Type definitions (.d.ts) properly generated  

## Next Steps

1. Add NPM_TOKEN to GitHub secrets (if using GitHub Actions)
2. Run the workflow via GitHub Actions UI or publish manually
3. Verify packages appear on npm: 
   - https://www.npmjs.com/package/@booru/moleculer-multi-serve
   - https://www.npmjs.com/package/@booru/vite-plugin-moleculer-runner

## Important Notes

- **OIDC Configuration**: npm has trusted publishing configured for this repository and pending validation
  - Deadline: Dec 31, 2026, 1:10 PM UTC
  - First successful publish will validate the configuration
  - After validation, future publishes can use OIDC without tokens

- **Package Versions**: Both packages are v2.0.0 with:
  - TypeScript 7.1.0 (strict mode)
  - Vite 8.1.0
  - Moleculer 0.15.2
  - Full type safety with generated .d.ts files

## Troubleshooting

If the workflow fails:

1. **Build errors**: Check that all fixes are deployed (`git pull` latest main)
2. **Publishing errors**: Verify NPM_TOKEN is correct and has publish permissions
3. **2FA errors**: Local publishing requires interactive 2FA code entry
4. **OIDC errors**: Ensure `NPM_CONFIG_PROVENANCE=true` is set in workflow environment

## Files Modified

- `.github/workflows/release.yml` - Updated with workflow_dispatch trigger
- `packages/runner/tsconfig.json` - Fixed declaration generation
- `packages/runner/package.json` - Updated build script
- `packages/multi-serve/tsconfig.json` - Fixed declaration generation
- `packages/multi-serve/package.json` - Updated build script
