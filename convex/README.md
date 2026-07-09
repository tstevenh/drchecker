# Convex Backend

This directory contains the Convex backend for Backlink Vendor QA.

Run the first-time setup locally:

```bash
npx convex dev
npx convex env set BETTER_AUTH_SECRET "$(openssl rand -base64 32)"
npx convex env set SITE_URL http://localhost:3000
```

Then copy the generated Convex URLs into `.env.local`:

```bash
NEXT_PUBLIC_CONVEX_URL=https://your-deployment.convex.cloud
NEXT_PUBLIC_CONVEX_SITE_URL=https://your-deployment.convex.site
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Anonymous users can run one-off audits through the Next.js API route. Signed-in
users get audit jobs and rows persisted to Convex.
