# Easy Clean Facility Services website

TanStack Start (React, server-rendered) site for ECFS, with an admin panel at `/admin`.

## Run it locally

Requires Node.js 24 or newer (the database uses Node's built-in `node:sqlite`).

```sh
npm install
npm run dev          # http://localhost:8080
```

### Create an admin account

```sh
npm run admin:create -- you@company.in
```

It asks for a password (at least 10 characters). Run it again with the same email to reset
a forgotten password. Then sign in at `/admin`. More admins can be added from the panel.

## The admin panel

| Section | What it does |
| --- | --- |
| Dashboard | New enquiries at a glance |
| Enquiries | Every contact-form submission: search, filter, mark contacted or closed, notes, CSV export |
| Blog | Write, edit, unpublish or delete posts, with a cover image |
| Page content | Edit the home page, services, industries and service-area pages, FAQs, reviews, site photos and videos. "Restore original" undoes your edits |
| Images & videos | Upload JPG/PNG/WebP images (8 MB) and MP4/WebM videos (150 MB) |
| Admins | Add or remove admins, change your password |

## Production

```sh
npm run build
npm start            # PORT=3000 by default; set PORT to change it
```

The site needs a host with a **persistent disk** (a VPS, or a platform with a mounted volume),
because the database and uploads live on disk:

- `DATA_DIR` – folder for `ecfs.db` and `uploads/` (default `./data`). **Back it up.**
- `VITE_SITE_URL` – public address used in canonical links and the sitemap (set at build time).
- Run it behind HTTPS (the admin cookie is marked Secure in production).

## Checks

```sh
npm test
npm run lint
npx tsc --noEmit
```
