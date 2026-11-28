# Bittree

A responsive, full-stack link-in-bio web application built with **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, and **MongoDB**.

## Features

- **Responsive Landing Page (`/`)**: Hero handle claim form, interactive **Live Theme Preview** (`Royal Plum`, `Lime Forest`, `Midnight Slate`, `Sunset Coral`), live **Handle Availability Lookup**, feature highlights, pricing overview, and an interactive FAQ accordion.
- **Interactive Builder (`/generate`)**:
  - Claim and verify handle availability in real time (`GET /api/add?handle=...`).
  - Add up to 25 links with reordering (`↑`/`↓`), removal, and automatic URL protocol normalization (`https://`).
  - Choose from 4 curated themes, add an optional avatar URL (with automatic initials fallback), write a bio, and preview changes in the **Live Phone Preview**.
- **Public Profile Pages (`/[handle]`)**: Mobile-first, dynamically rendered (`force-dynamic`) profile pages with safe external links, one-tap **Share Profile** / copy URL action, and a custom 404 page for unclaimed handles.
- **Deployment Health Check (`/api/health`)**: Pings MongoDB (`Bit-tree` database) and returns `200` when healthy or `503` when misconfigured/unreachable.

## Tech Stack

- **Framework**: Next.js `16.0.1` (App Router, Turbopack)
- **UI**: React `19.2.0`, Tailwind CSS `^4`, `react-toastify`
- **Database**: MongoDB (`mongodb` `^7.0.0`)

## Project Structure

```text
app/
  [handle]/page.js       # Dynamic public profile page
  api/
    add/route.js         # GET handle availability & POST create profile
    health/route.js      # GET health & MongoDB ping check
  generate/page.js       # Builder page with Live Phone Preview
  globals.css            # Global styles
  icon.svg & favicon.ico # Bittree app icons
  layout.js              # Root layout & metadata
  not-found.js           # Custom 404 page for unclaimed handles
  page.js                # Landing page
components/
  Navbar.js              # Responsive navbar + "Open your Bittree" modal
  ProfileActions.js      # Share / Copy Link & Create CTA
  ProfileAvatar.js       # Avatar with graceful initials fallback
lib/
  mongodb.js             # Lazy MongoDB client & DB helper
  themes.js              # Shared theme definitions
```

## Local Development

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and set your MongoDB connection string:
   ```bash
   cp .env.example .env.local
   ```
   Required in `.env.local`:
   - `MONGODB_URI`: Your MongoDB Atlas or local MongoDB connection URI.
   - `NEXT_PUBLIC_HOST`: Public base URL (e.g. `http://localhost:3000` locally, or your production domain).

3. **Run the development server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

## Pre-Deployment Verification

Run these checks locally before deploying:

```bash
npm run lint
npm run build
npm run start
```

Verify the running production server:
- `GET /` → `200`
- `GET /generate` → `200`
- `GET /api/health` → `200` (`{"ok":true,"status":"healthy","database":"connected",...}`)

## Deployment Steps (Vercel)

1. **Prepare MongoDB**:
   - Ensure your MongoDB Atlas cluster (or hosted MongoDB instance) allows connections from your deployment platform (in MongoDB Atlas **Network Access**, allow `0.0.0.0/0` for serverless functions or configure Vercel IP integration).
   - Data is stored in the `Bit-tree` database, `links` collection.

2. **Push to GitHub / GitLab / Bitbucket**:
   - Ensure `.env.local` is **not** committed (`.env*` is already ignored in `.gitignore`).

3. **Import into Vercel**:
   - Go to [vercel.com/new](https://vercel.com/new) and import your repository.
   - Framework Preset: **Next.js** (auto-detected).
   - Build Command: `npm run build`
   - Output Directory: `.next` (default)

4. **Set Environment Variables in Vercel**:
   In **Project Settings → Environment Variables**, add:
   - `MONGODB_URI` = your production MongoDB connection string
   - `NEXT_PUBLIC_HOST` = `https://your-domain.vercel.app`

5. **Deploy & Verify**:
   - Click **Deploy**.
   - Once live, visit `https://your-domain.vercel.app/api/health` and confirm it returns `{"ok":true,"status":"healthy","database":"connected",...}`.
   - Test creating a handle on `/generate` and opening `/<your-handle>`.
