# Build My List — API (Scaffold)

This repository contains a Cloudflare Workers + TypeScript scaffold for the "Build My List" API.

Overview
- Runtime: Bun for local development and tests.
- Hosting: Cloudflare Workers (free tier). Use `wrangler` or Cloudflare Pages Functions to deploy.
- Database: MongoDB Atlas (free tier). Use the Atlas Data API for serverless-friendly HTTP access.

Local development

1. Install Bun: https://bun.sh
2. Install Miniflare for local Workers emulation: `npm install -D miniflare`
3. Start local worker:

```bash
npx miniflare src/workers-entry.ts --watch
```

Run tests:

```bash
bun test
```

Project layout
- `src/` — Worker entry, routes, and DB wrapper
- `tests/` — Bun tests
- `wrangler.toml` — (to be added) Cloudflare config

Status
- Scaffolded initial project files and placeholder route handlers. Next: parse the provided PDF and implement each endpoint and data model exactly as specified.
