# مفتاح للعقارات — Miftah Real Estate

Full-stack real estate site (React + TS + Tailwind / Express + MongoDB), fully Arabic/RTL.

## Structure

- `server/` — Express + Mongoose API, Cloudinary image uploads, JWT admin auth. Deployable to Vercel as serverless functions (`server/api/index.js`).
- `client/` — React + TypeScript + Tailwind CSS (RTL, Arabic). Deployable to Vercel as a static Vite build.

## Local setup

1. **Database**: set `MONGO_URI` in `server/.env` to your MongoDB connection string (local `mongodb://127.0.0.1:27017/miftah` or an Atlas URI).
2. **Images**: set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` in `server/.env` (free tier at cloudinary.com).
3. **WhatsApp**: set your real business number in `client/src/utils/whatsapp.ts` (`WHATSAPP_NUMBER`) and in `server/.env` (`WHATSAPP_NUMBER`) before going live.
4. Install dependencies:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
5. Seed placeholder listings + the admin account:
   ```bash
   npm run seed
   ```
   This prints the generated admin **email/password** to the console — copy them, they're only shown once. Re-running this wipes and regenerates both the listings and the admin account.
6. Run both dev servers together:
   ```bash
   npm run dev
   ```
   - Client: http://localhost:5173
   - Server: http://localhost:5000

## Deploying (Vercel)

Deploy as **two separate Vercel projects** from this same repo:

- **Server**: Root Directory = `server`. Set environment variables `MONGO_URI`, `JWT_SECRET`, `WHATSAPP_NUMBER`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and `CLIENT_ORIGIN` (the client project's URL, no trailing slash).
- **Client**: Root Directory = `client`. Set `VITE_API_URL` to `https://<your-server-project>.vercel.app/api` (must include `/api`, no trailing slash) — this is baked in at build time, so redeploy after changing it.

## Notes

- Image uploads go straight to Cloudinary (`server/src/utils/uploadToCloudinary.js`) — no local disk storage, since serverless functions have a read-only filesystem.
- Seed data's photos are locally generated placeholder SVGs, inlined as `data:` URIs (clearly labeled as placeholders, not real property photos) — no filesystem or Cloudinary dependency for seed data.
- The 4 seeded listings and the WhatsApp number are placeholders — replace them with real inventory and your real business number before advertising this as a live site.
