# Critical: Fix NPM 2FA to Complete Publishing

## Problem
The publishing workflow requires 2FA (Two-Factor Authentication) which OIDC trusted publishing cannot handle automatically. The npm warning says:

> "Trusted publishing config not yet validated. Publish once before Dec 31, 2026, 1:10 PM UTC to validate this configuration."

This means we MUST publish before the deadline, but we're blocked by 2FA.

## Solution: Add NPM_TOKEN Secret to GitHub

### Step 1: Create NPM Publish Token Locally

Run this in your terminal:
```bash
npm token create
```

This will:
1. Prompt for your npm **password**
2. Prompt for your npm **2FA/OTP code**
3. Display a token like: `npm_xxxxxxxxxxxxxxxxxxxx`

**Copy the entire token** - you'll need it next.

### Step 2: Add Token to GitHub Repository Secrets

1. Go to: https://github.com/prasadmadanayake/moleculer-plugins/settings/secrets/actions
2. Click **"New repository secret"**
3. Name: `NPM_TOKEN`
4. Value: Paste the entire token from Step 1
5. Click **"Add secret"**

### Step 3: Update Workflow to Use Token

The workflow at `.github/workflows/release.yml` needs to use the NPM_TOKEN:

```yaml
name: Publish Package to npmjs
on:
  release:
    types: [published]
permissions:
  contents: read
  id-token: write
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '22.x'
          registry-url: 'https://registry.npmjs.org'
          scope: '@booru'
      - run: npm ci
      - run: npm run release
        env:
          NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
          NPM_CONFIG_PROVENANCE: 'true'
```

The key line is:
```yaml
NODE_AUTH_TOKEN: ${{ secrets.NPM_TOKEN }}
```

This tells npm to use the token from the secret instead of trying OIDC alone.

### Step 4: Trigger Workflow

After adding the secret and updating the workflow:

1. Go to: https://github.com/prasadmadanayake/moleculer-plugins/actions/runs/52524604349
2. Click **"Re-run all jobs"** button
3. Wait for the workflow to complete
4. Both packages v2.0.0 will be published to npm
5. ✅ OIDC trusted publishing will be validated

---

## Why This Works

- **First publish uses NPM_TOKEN**: This bypasses the 2FA requirement and allows the publish to succeed
- **npm with --provenance flag**: Records that this publish came from GitHub Actions
- **After first successful publish**: npm validates your OIDC configuration
- **Future publishes**: Can use pure OIDC without tokens stored in secrets

---

## Timeline

- **Now**: Configure NPM_TOKEN secret (5 minutes)
- **Then**: Re-run workflow (2 minutes to run)
- **Result**: Both v2.0.0 packages live on npm ✅
- **Before Dec 31, 1:10 PM UTC**: OIDC validation complete ✅

---

## Alternative: Use Automation CLI

If you don't want to store a token, you can use npm automation token with limited scope, but it still requires initial 2FA.

The simplest path: Store the token now, publish, and then delete the secret after validation is complete.
