# My Little Archive

A mobile-first monthly memory archive built for Netlify.

## Features
- Public read-only monthly archive, year selector, 12 month cards
- Admin-only create/edit/delete, multiple photo upload, photo gallery
- Netlify Blobs persistence for JSON archive and images
- Netlify Identity login; server-side allowlist check for writes
- Cream, dusty rose, burgundy and antique-gold visual system

## Required setup before deployment
1. Create a Netlify Identity user for the owner and enable Identity in the project dashboard.
2. Set the project environment variable `ADMIN_EMAIL` to the exact email address of that Identity user. Scope it to Functions and builds/runtime as appropriate.
3. Disable public self-registration (invite-only) in Identity settings and invite only the owner.
4. Deploy the site with Netlify CLI or connect its Git repository. Netlify Blobs stores are created on first write.
5. Test public reads and admin writes after deployment.

## Local development
- `npm install`
- `npx netlify dev`

## Deploy
- Install Netlify CLI and authenticate: `npm install -g netlify-cli`, `netlify login`
- Link to the existing site: `netlify link --name judy-monthly-memories`
- Preview deploy: `netlify deploy` (do not use `--prod` until explicitly approved)

## Important limitations
- Image uploads are limited to 4 MB each due to the Netlify Functions request-body limit.
- This project uses Netlify Blobs for a single-owner archive. It is appropriate for low-concurrency personal use, not multi-user collaborative editing.
- Admin auth must be configured in the Netlify dashboard before writes are enabled.
- The public photo-serving endpoint is intentionally public because the site is public; do not upload sensitive/private images.
- Set the Netlify Blobs region consistently in both functions (`ap-southeast-1`).
