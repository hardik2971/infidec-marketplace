---
title: Auto-Deploy with GitHub Actions
description: How the sample GitHub Actions workflow analyses, builds and deploys the Booqora Rental Platform on every push, with preview URLs for pull requests.
---

The download does not include a `.github` folder. If you keep your copy on GitHub, add the workflow below as `.github/workflows/deploy.yml` at the root of your repository. Every push to `main` then builds the **Rental Platform** and deploys it to Firebase Hosting. Every pull request gets its own temporary preview URL.

## What the workflow does

| Job | Runs on | Steps |
|---|---|---|
| `build` | Every push and pull request to `main`, and manual runs | Checkout → Flutter **3.41.4** (stable, cached) → `flutter pub get` → `flutter analyze --no-fatal-infos` → `flutter build web --release` → upload `build/web` as an artifact (kept 7 days) |
| `deploy-live` | Pushes to `main` and manual runs (not pull requests) | Download the artifact → validate the service-account secret → `firebase deploy --only hosting:platform` → best-effort `firebase deploy --only firestore:rules,storage` |
| `deploy-preview` | Pull requests from the same repository | Deploys the artifact to a Hosting **preview channel** that expires after 7 days and comments the URL on the pull request |

Every job runs in `platform/` (`defaults.run.working-directory`). A `concurrency` group cancels an older run on the same branch when you push again.

:::note The analyser is a gate
`flutter analyze --no-fatal-infos` fails the build on **errors and warnings** (infos are allowed). An unused import, for example, stops the deploy. Run the same command locally before you push.
:::

:::warning Functions are not deployed by CI
The workflow deploys **hosting and rules only**. Deploy Cloud Functions from your computer ([Deploy Functions, Rules & Indexes](doc:installation/backend-deploy#3-deploy-the-functions)). The Marketing Website is not built by this workflow either; deploy it as in [Build & Deploy](doc:web/deployment).
:::

## 1. Point the workflow at your project

Create `.github/workflows/deploy.yml` with the content below, then replace the placeholders:

| Line | Change to |
|---|---|
| `url: https://your-platform-site.web.app` (environment `production`) | Your platform URL |
| `--project your-firebase-project-id` (twice, in `deploy-live`) | `--project` with your project ID |
| `projectId: your-firebase-project-id` (in `deploy-preview`) | Your project ID |
| `target: platform` | Keep, as long as `.firebaserc` maps `platform` to your site |

If your repository root is not the package root, adjust `working-directory`, `path` and `entryPoint` to the folder that contains the Rental Platform. If you change Flutter versions locally, update `flutter-version: 3.41.4` to match.

```yaml title=".github/workflows/deploy.yml"
name: Build & deploy Booqora

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  workflow_dispatch:

concurrency:
  group: deploy-${{ github.ref }}
  cancel-in-progress: true

defaults:
  run:
    working-directory: platform

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: subosito/flutter-action@v2
        with:
          flutter-version: 3.41.4
          channel: stable
          cache: true

      - name: Install dependencies
        run: flutter pub get

      - name: Analyze (fails on errors and warnings)
        run: flutter analyze --no-fatal-infos

      - name: Build web (release)
        run: flutter build web --release

      - uses: actions/upload-artifact@v4
        with:
          name: web-build
          path: platform/build/web
          retention-days: 7

  # Push to main → deploy to the live site + security rules.
  deploy-live:
    if: github.event_name != 'pull_request'
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: production
      url: https://your-platform-site.web.app
    steps:
      - uses: actions/checkout@v4
      - uses: actions/download-artifact@v4
        with:
          name: web-build
          path: platform/build/web
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - name: Deploy website (Firebase Hosting)
        env:
          FIREBASE_SERVICE_ACCOUNT: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
        run: |
          if [ -z "$FIREBASE_SERVICE_ACCOUNT" ]; then
            echo "::error::Add the FIREBASE_SERVICE_ACCOUNT repository secret (Settings → Secrets and variables → Actions)."
            exit 1
          fi
          printf '%s' "$FIREBASE_SERVICE_ACCOUNT" > "$RUNNER_TEMP/sa.json"
          # Validate the secret without printing it.
          node -e '
            const fs = require("fs");
            let j;
            try { j = JSON.parse(fs.readFileSync(process.argv[1], "utf8")); }
            catch (e) { console.log("::error::FIREBASE_SERVICE_ACCOUNT is not valid JSON (" + e.message + "). Paste the ENTIRE key file, from { to }."); process.exit(1); }
            const miss = ["type","project_id","private_key","client_email"].filter(k => !j[k]);
            if (miss.length) { console.log("::error::Secret JSON is missing: " + miss.join(", ")); process.exit(1); }
            if (!j.private_key.includes("BEGIN PRIVATE KEY")) { console.log("::error::private_key in the secret looks damaged."); process.exit(1); }
            console.log("::notice::Using service account " + j.client_email + " for project " + j.project_id);
          ' "$RUNNER_TEMP/sa.json"
          export GOOGLE_APPLICATION_CREDENTIALS="$RUNNER_TEMP/sa.json"
          set +e
          npx --yes firebase-tools@15 deploy \
            --only "hosting:platform" \
            --project your-firebase-project-id --non-interactive \
            --message "GitHub ${GITHUB_SHA::7}" 2>&1 | tee "$RUNNER_TEMP/deploy.log"
          status=${PIPESTATUS[0]}
          if [ "$status" -ne 0 ]; then
            rm -f "$RUNNER_TEMP/sa.json"
            # Surface the real error as annotations (visible on the run summary).
            grep -iE "error|denied|permission|not found|invalid|failed" "$RUNNER_TEMP/deploy.log" | tail -8 | while IFS= read -r line; do
              echo "::error::${line:0:400}"
            done
            exit "$status"
          fi
          # Security rules: best effort. Needs the "Service Usage Consumer" role on the
          # service account; the currently deployed rules stay active if this is skipped.
          npx --yes firebase-tools@15 deploy --only "firestore:rules,storage" \
            --project your-firebase-project-id --non-interactive \
            || echo "::warning::Website deployed. Security rules were not redeployed by CI (grant the service account the Service Usage Consumer role to enable this)."
          rm -f "$RUNNER_TEMP/sa.json"

  # Pull request → temporary preview URL (expires in 7 days), commented on the PR.
  deploy-preview:
    if: github.event_name == 'pull_request' && github.event.pull_request.head.repo.full_name == github.repository
    needs: build
    runs-on: ubuntu-latest
    permissions:
      contents: read
      pull-requests: write
      checks: write
    steps:
      - uses: actions/checkout@v4
      - uses: actions/download-artifact@v4
        with:
          name: web-build
          path: platform/build/web
      - uses: FirebaseExtended/action-hosting-deploy@v0
        with:
          repoToken: ${{ secrets.GITHUB_TOKEN }}
          firebaseServiceAccount: ${{ secrets.FIREBASE_SERVICE_ACCOUNT }}
          projectId: your-firebase-project-id
          target: platform
          entryPoint: platform
          expires: 7d
```

## 2. Create a service account

:::steps
### Open IAM
Google Cloud Console → **IAM & Admin → Service Accounts** for your project → **Create service account**, for example `github-deploy`.

### Grant roles
Give it **Firebase Hosting Admin** (hosting and preview channels). To let CI also redeploy rules, add **Firebase Rules Admin** and **Service Usage Consumer**.

### Create a key
Open the account → **Keys → Add key → Create new key → JSON**. A `.json` file downloads.
:::

:::danger Treat the key like a password
Never commit the JSON file. Keep it in a git-ignored folder (add `secret/` and `*-firebase.json` to your `.gitignore`) and delete local copies you no longer need.
:::

## 3. Add the GitHub secret

In your repository: **Settings → Secrets and variables → Actions → New repository secret**.

| Name | Value |
|---|---|
| `FIREBASE_SERVICE_ACCOUNT` | The **entire** contents of the JSON key file, from `{` to `}` |

The `deploy-live` job checks this secret before using it, without printing it. It stops with a clear error if the secret is missing, is not valid JSON, lacks `type`, `project_id`, `private_key` or `client_email`, or has a damaged private key. On success it logs which service account and project it uses.

## 4. Push and watch

```bash title="Terminal"
git add .
git commit -m "Point CI at my Firebase project"
git push origin main
```

Open the **Actions** tab. A green run means the platform is live. You can also start a run by hand with **Run workflow** (`workflow_dispatch`).

## Rules deploy is best effort

After hosting succeeds, the job tries to deploy `firestore:rules` and `storage`. If the service account lacks the **Service Usage Consumer** role, this step prints a warning (*"Security rules were not redeployed by CI"*) and the run still passes. The rules already in Firebase stay active. Grant the role, or deploy rules locally, when you change `firestore.rules` or `storage.rules`.

## When a deploy fails

The job copies the most relevant error lines from the deploy log into **annotations** on the run summary, so you rarely need to open the raw log. Common causes:

| Annotation | Fix |
|---|---|
| *Add the FIREBASE_SERVICE_ACCOUNT repository secret* | Create the secret (step 3) |
| *is not valid JSON* | Paste the whole key file again, including the braces |
| *Permission denied* / *403* | Add **Firebase Hosting Admin** to the service account |
| *Hosting target platform not detected* | Check `.firebaserc` maps `platform` to your site and is committed |
| Analyse step fails | Fix the warnings shown in the log, or run `flutter analyze` locally |

**Next:** [Backups & Monitoring →](doc:installation/backups)
