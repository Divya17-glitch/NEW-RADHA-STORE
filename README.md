# RADHA STORE — GitHub and Vercel

**No database, API keys or environment variables are required.** Use the complete extracted project, not a ZIP committed as one file. It uses Next.js 16.4.6 and npm.

## Upload the complete site from Windows

1. In File Explorer, right-click the ZIP → **Extract All**. Use a short new path, for example `C:\Sites\RadhaStore`. Open the folder that contains `package.json`, `package-lock.json`, `assets`, `src` and `public` together.
2. Sign in to **GitHub Desktop**. Choose **File → New repository** and create a new empty repository named `radha-store` in a **different** parent folder. Do not initialize a README, license or extra ignore file.
3. Choose **Repository → Show in Explorer**. Copy **all the extracted contents together** into this repository folder, not the outer folder or the ZIP. Keep all subfolders as they are. If Windows hides files, enable **View → Show → Hidden items**. Do not copy `.env`, `node_modules` or `.next` from an older project.
4. In GitHub Desktop, keep all project files selected. Enter a summary, **Commit to main**, then **Publish repository**. On GitHub, confirm `package.json` is at the root and you can open `public/products/pw28.webp` and `assets/original-images.b64`.

**Why Desktop?** GitHub's browser uploader accepts only 100 files at once. This project contains more than twice that many. GitHub Desktop publishes all folders in one commit without manual image uploads. No Git LFS is needed.

## Connect to Vercel

1. In Vercel select **Add New → Project**, connect your GitHub account and import this new repository. Do not connect an older project branch.
2. Use **Next.js**, root **`./`** (the folder with `package.json`), Node **22.x**, default install, build and output settings. Leave environment variables empty. Click **Deploy**. Do not set the output directory to `public` or enable static export.
3. Check `/api/health` for `ok: true` and `storage: local`. Open `/shop`, add a product and reload. The cart is stored on that device in the browser. Orders and enquiries go to WhatsApp; prices are on request where not supplied.

## Source files and images

- `PROJECT-TREE.txt` lists all files. `src/lib/catalog.ts` contains all 138 entries across 7 categories and 16 subcategories. `src/lib/store.ts` holds contact, gallery, map and policy information.
- Original files are in `public/products/`, `public/collections/`, `public/gallery/`, `public/images/` and `src/app/icon.svg`. Keep the filenames and case. `assets/image-manifest.json` records checksums and SKU mappings. `assets/original-images.b64` is a lossless build-only recovery copy; the Next.js config restores missing, empty, truncated or Git LFS pointer files before compiling. Neither backup file is downloaded by shoppers.
- Hand Bell-Ghanti, Puja Thali and Oil Lamp (searchable as Lotus Oil Lamp) open with the original photo. **View in 3D** loads an interactive model based on that image. The photo remains available without WebGL.

## Local checks and optional database

Use Node 22.x with npm in the extracted root. Run `npm install` or `npm ci`, then `npm run dev`. For production use `npm run build` and `npm start`. Checks: `npx next typegen`, `npm run typecheck`, `npm run lint`, `node --test tests/*.test.mjs`.

Optional server-side cart sync only: set `DATABASE_URL` to your own PostgreSQL URL in a private `.env.local`, run `npx drizzle-kit push` once for the intended database, and add the same server-only variable in Vercel settings before redeploying. Never commit its value. Without it or during outages, the store uses localStorage. No connection or migration runs during the build.
