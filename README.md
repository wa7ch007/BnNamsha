# عقارات بن نمشة — Bin Nemshah Real Estate

Full-stack real estate site (React + TS + Tailwind / Express + MongoDB) for a Khamis Mushait real estate agency.

## Structure

- `server/` — Express + Mongoose API, image uploads (`server/uploads`), JWT admin auth
- `client/` — React + TypeScript + Tailwind CSS (RTL, Arabic)

## Setup

1. **Database**: set `MONGO_URI` in `server/.env` to your MongoDB connection string (local `mongodb://127.0.0.1:27017/bin_nemshah` or an Atlas URI).
2. Install dependencies:
   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```
3. Seed placeholder listings + the admin account:
   ```bash
   npm run seed
   ```
   This prints the generated admin **email/password** to the console — copy them, they're only shown once.
4. Run both dev servers together:
   ```bash
   npm run dev
   ```
   - Client: http://localhost:5173
   - Server: http://localhost:5000

## Notes

- Uploaded images are stored on local disk under `server/uploads` and served at `/uploads/...`. The upload logic lives entirely in `server/src/middleware/upload.js` — swap the `multer.diskStorage` engine there for an S3/Cloudinary multer storage engine later without touching any route/controller code.
- Seed data's photos are locally generated placeholder SVGs (clearly labeled as placeholders), not real property photos.
- WhatsApp business number is `+966551300626`, used for both owner-submission deep links and seeker "contact" links (`server` doesn't need credentials for this — it's a client-side `wa.me` link).
