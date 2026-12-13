# Server (`server/`)

Express REST API on MongoDB (Mongoose).

## Commands

```bash
npm start         # node app.js (listens on http://localhost:1234)
```

## Architecture

Layered: **Router → Middleware → Controller → Service → Model**. Entry point `app.js` wires CORS, `express.json()`, DB connection, and route registration.

- `routers/`, `controllers/`, `services/` — see `.claude/rules/api.md`. Existing services:
  - `shoppingCart.service.js` — `resolveCart` derives name, price, image and `isAvailable`/`previousPrice` from `courses` at read time, plus `subtotal` and `totalSavings` (available courses only); used by every cart response and by `orders.post`, so displayed and charged totals can't diverge
  - `pricing.service.js` — `getCurrentPrice(course)` returns the sale price (`discountPercent` + `saleEndsAt` in the future) or the regular price; the sale price is never stored. Used by the `currentPrice` virtual on `courses`, `resolveCart` and `addToCart`
  - `media.service.js` — `signUpload` signs Cloudinary uploads (allowed preset and folders only); `isCloudinaryUrl` checks a URL belongs to our Cloudinary account
- `models/<entity>.js` — `mongoose.Schema` → `export default mongoose.model("<collectionPlural>", XxxSchema)`
- `middlewares/jwt.middleware.js` — validates `Authorization: Bearer <token>`, sets `req.user = { userId, role }`
- `middlewares/isAdmin.middleware.js` — gates admin-only actions

## Conventions

- ES Modules, `.js` extensions required in import paths
