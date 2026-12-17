# Vynfes Portfolio

A responsive Next.js portfolio and admin dashboard for Vynfes.

## Requirements

- Node.js 20.9 or newer
- npm 10+
- A GitHub repository for production content storage (recommended)

## Local setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000.

For local development without GitHub, keep `USE_LOCAL_CONTENT=true` in `.env.local`. The admin panel will update the JSON files in `data/` on your local machine. Do not use local file writes as production storage on serverless hosting.

## Admin setup

1. Set `ADMIN_USERNAME` to a unique username.
2. Set `ADMIN_PASSWORD` to a strong password.
3. Set `SESSION_SECRET` to a random secret of at least 32 characters.
4. Start the app and open `/admin/login` (also linked from the footer).

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"
```

The session cookie is HttpOnly, SameSite=Strict, and expires after eight hours. Admin write endpoints check authentication and same-origin requests.

**Production security note:** the included login endpoint has a small in-memory attempt limiter. On multi-instance/serverless production, this limiter is not shared between instances. Add a provider-level rate limit or a shared rate-limit service before exposing the admin login publicly. Keep environment secrets private and use HTTPS.

## GitHub JSON storage

Create a repository and put this application in its default branch. Create a fine-grained GitHub token with access only to that repository and **Contents: Read and write** permission. Add these environment variables in your hosting provider:

- `GITHUB_TOKEN`
- `GITHUB_OWNER`
- `GITHUB_REPO`
- `GITHUB_BRANCH` (usually `main`)
- `USE_LOCAL_CONTENT=false`

The application reads JSON from `data/*.json` through the GitHub Contents API and commits admin changes back to the same files. The GitHub token is only used server-side.

For local development with GitHub persistence, set `USE_LOCAL_CONTENT=false` and configure the same GitHub variables. This will write directly to the configured repository, so use a test branch/repository while experimenting.

## Adding project videos

1. Upload a thumbnail image manually to Postimages.
2. Copy the **direct image URL** (typically `https://i.postimg.cc/...`).
3. In Admin → Projects, paste the YouTube URL and direct cover URL.
4. Preview the cover and save.

The active project can autoplay muted when browser policy allows it. Only the active carousel card mounts a YouTube player. Other cards show their cover. Autoplay may be blocked by some browsers; the user can press Play.

## Deployment

The app uses Next.js App Router route handlers and Node.js APIs for GitHub access and session signing. Deploy first to a platform that supports standard Next.js Node/serverless runtime (for example, Vercel Pro or another compatible Node host). Check the provider's current terms and limits before using a free plan for a portfolio intended to attract paid client work.

Cloudflare's Next.js path is evolving; verify current vinext/OpenNext compatibility before deploying this exact project there. Do not assume every Node API or Next.js feature is supported by every adapter.

## Checks

```bash
npm run typecheck
npm run lint
npm run build
```

## Notes

- Initial project list is empty intentionally; no client work or achievements are fabricated.
- The public website uses editable JSON content.
- The admin supports Hero, Projects, Services, About, Contact, Appearance, Footer, and General settings.
- The public page currently renders server-side from configured content storage.
