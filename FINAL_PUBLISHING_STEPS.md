# Final Steps to Publish v2.0.0 - Complete Action Plan

## ✅ What's Done
- **Code**: All v2.0.0 updates complete (TypeScript 7, Vite 8, HMR, multi-root support)
- **Build**: Both packages build successfully and verified with npm publish --dry-run
- **GitHub Release**: v2.0.0 release created and published
- **Workflow**: GitHub Actions configured for publishing
- **Trusted Publishing**: Configured on npm (waiting for first validation)
- **Git**: All code committed to main branch

## 🚨 What's Blocking: 2FA Security

npm requires 2-Factor Authentication for publishing. We need an NPM_TOKEN secret in GitHub Actions to bypass the 2FA prompt during automated workflows.

## 🎯 Final Steps (Follow in Order)

### STEP 1: Generate NPM Token (Local Machine - 2 minutes)

Open your terminal and run:
```bash
npm token create
```

This will:
1. Ask for your npm **password** → Enter it
2. Ask for your npm **2FA code** → Enter your authenticator code
3. Display your token: `npm_xxxxxxxxxxxxxxxxxxxx...` (long hex string)

**Copy the entire token starting with `npm_`**

### STEP 2: Add Token to GitHub Secrets (Browser - 2 minutes)

1. Go to: https://github.com/prasadmadanayake/moleculer-plugins/settings/secrets/actions
2. Click **"New repository secret"** (green button)
3. **Name field**: `NPM_TOKEN`
4. **Value field**: Paste your token from Step 1
5. Click **"Add secret"** button

### STEP 3: Re-run Publishing Workflow (Automatic - 2 minutes)

1. Go to: https://github.com/prasadmadanayake/moleculer-plugins/actions/runs/52524604349
2. Find the **"Build"** job in the workflow
3. Click **"Re-run all jobs"** button
4. Watch the workflow run:
   - npm ci ✅
   - npm run release ✅
   - Both packages publish to npm ✅

### STEP 4: Verify Publishing Success (2 minutes)

After workflow completes successfully:

```bash
# Check multi-serve
npm info @booru/moleculer-multi-serve@2.0.0

# Check runner
npm info @booru/vite-plugin-moleculer-runner@2.0.0
```

Both should display v2.0.0 as available.

### STEP 5: Validate OIDC (Optional - After Success)

Once published, you can optionally delete the NPM_TOKEN secret from GitHub (future publishes will use pure OIDC):

1. Go to: https://github.com/prasadmadanayake/moleculer-plugins/settings/secrets/actions
2. Find `NPM_TOKEN` secret
3. Click **"Delete"** button
4. Confirm deletion

Then update the workflow to remove `NODE_AUTH_TOKEN` for future releases.

---

## 📦 Expected Outcomes After Step 3

**npm Package Registry:**
- ✅ `@booru/moleculer-multi-serve@2.0.0` published
- ✅ `@booru/vite-plugin-moleculer-runner@2.0.0` published
- ✅ Both marked as latest versions
- ✅ Public access enabled
- ✅ Provenance metadata recorded

**GitHub:**
- ✅ Workflow run succeeds
- ✅ Release shows "published" status

**npm Trusted Publishing:**
- ✅ Configuration validated
- ✅ Future publishes can use pure OIDC
- ✅ Before Dec 31, 2026 1:10 PM UTC deadline ✓

---

## 📋 Troubleshooting

### "Package not found after publish"
- npm cache: `npm cache clean --force`
- Or try: `npm info @booru/moleculer-multi-serve@latest`

### "Workflow still fails with 404"
- Verify NPM_TOKEN secret was added: https://github.com/prasadmadanayake/moleculer-plugins/settings/secrets/actions
- Check the token doesn't have typos (copy-paste carefully)
- Try re-running workflow again

### "2FA code doesn't work locally"
- Make sure you're entering the code from your authenticator app (time-based)
- Code is typically 6 digits and expires every 30 seconds
- If timeout, wait for a fresh code and try again

---

## 📚 Documentation Created

- **FIX_2FA_PUBLISHING.md**: Details on 2FA workaround and NPM_TOKEN usage
- **NPM_PUBLISHING_SETUP.md**: Complete guide on trusted publishing setup
- **NPM_SETUP_QUICK_START.md**: Quick reference checklist
- **PUBLISHING_STATUS.md**: Overall status and next steps
- **RELEASE_NOTES_v2.0.0.md**: What's included in the release

---

**You're almost there! Just 5 steps, 5 minutes total to get v2.0.0 live on npm!** 🎉
