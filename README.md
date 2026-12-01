# Easy Clean Facility Services website

TanStack Start (React, server-rendered) site for ECFS, with an admin panel at `/admin`.

## Run it locally

Requires Node.js 24. Locally the database is a file (`data/ecfs.db`) and uploads go to
`data/uploads/`, so no accounts are needed.

```sh
npm install
npm run dev          # http://localhost:8080
```

### The admin login

The panel has one login, built into the code: `src/server/auth.ts` (`BUILT_IN_LOGIN`) holds
the email and a scrypt fingerprint of the password, never the password itself (the
repository is public). Sign in at `/admin`; no setup is needed.

To change the password:

```sh
npm run admin:password -- you@company.in
```

Paste what it prints over `BUILT_IN_LOGIN`, then commit and push. Every device is signed out.
Setting both `ADMIN_EMAIL` and `ADMIN_PASSWORD` (in `.env` or Vercel) overrides the built-in
login.

## The admin panel

| Section         | What it does                                                                                                                                 |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard       | New enquiries at a glance                                                                                                                    |
| Enquiries       | Every contact-form submission: search, filter, mark contacted or closed, notes, CSV export                                                   |
| Blog            | Write, edit, unpublish or delete posts, with a cover image                                                                                   |
| Page content    | Edit the home page, services, industries and service-area pages, FAQs, reviews, site photos and videos. "Restore original" undoes your edits |
| Images & videos | Upload JPG/PNG/WebP images (8 MB) and MP4/WebM videos (150 MB)                                                                               |
| Login & email   | Shows the admin login and the enquiry email settings, with a test email button                                                               |

## Hosting on Vercel

On Vercel the site runs as serverless functions with no lasting disk, so it keeps its data
in two hosted services instead of `data/`:

| What                                           | Where                                       | Settings (Vercel → Project → Settings → Environment Variables) |
| ---------------------------------------------- | ------------------------------------------- | -------------------------------------------------------------- |
| Database (admins, enquiries, page edits, blog) | [Turso](https://turso.tech) (hosted SQLite) | `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`                       |
| Uploaded images and videos                     | Vercel Blob (a **public** store)            | `BLOB_READ_WRITE_TOKEN`                                        |
| Enquiry emails (optional)                      | any SMTP mailbox                            | `SMTP_*`, `ENQUIRY_EMAIL_*` (see `.env.example`)               |
| Site address (optional)                        |                                             | `VITE_SITE_URL` (default `https://www.easycleanfacility.in`)   |

One-time setup:

1. **Database:** in Vercel, open **Storage → Create → Turso** (Marketplace), or create a
   database at turso.tech and add its URL and a token as the two variables above.
2. **Uploads:** open **Storage → Create → Blob**, choose public access, and connect it to the
   project. Vercel adds `BLOB_READ_WRITE_TOKEN` itself.
3. **Redeploy** (Deployments → ⋯ → Redeploy). The build writes `.vercel/output`, which Vercel
   deploys directly; no output-directory setting is needed. The tables are created on the
   first request.
4. **Sign in** at `/admin` with the built-in login.

How it works: uploads go from the admin's browser straight to Blob (Vercel functions accept
at most 4.5 MB per request), then the server checks the stored file and records it. Each
server instance re-reads page edits within about two seconds of a change.

## Hosting on your own server

```sh
npm run build
npm start            # PORT=3000 by default; set PORT to change it
```

Without the Turso and Blob settings the site uses the local disk, so the host needs a
**persistent disk** (a VPS, or a platform with a mounted volume):

- `DATA_DIR` – folder for `ecfs.db` and `uploads/` (default `./data`). **Back it up.**
- `VITE_SITE_URL` – public address used in canonical links and the sitemap (set at build time).
- Run it behind HTTPS (the admin cookie is marked Secure in production).

## Checks

```sh
npm test
npm run lint
npx tsc --noEmit
```
