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
  - `assistant.service.js` — `askAssistant(message, catalog)` sends the question and a numbered course catalog to Claude Haiku and returns `{ reply, courseNumbers }`, or `null` on any failure (the controller turns it into 503). The controller maps the numbers back to DB courses, so the model never supplies ids or prices. Exception to the "more than one controller" rule: it isolates the external API call. Needs `ANTHROPIC_API_KEY` (in `.env` locally, in Render's Environment in production); the client is created per request so a missing key fails only that request
  - `media.service.js` — `signUpload` signs Cloudinary uploads (allowed preset and folders only); `isCloudinaryUrl` checks a URL belongs to our Cloudinary account
- `models/<entity>.js` — `mongoose.Schema` → `export default mongoose.model("<collectionPlural>", XxxSchema)`
- `middlewares/jwt.middleware.js` — validates `Authorization: Bearer <token>`, sets `req.user = { userId, role }`
- `middlewares/isAdmin.middleware.js` — gates admin-only actions
- `middlewares/assistantRateLimit.middleware.js` — 20 requests per hour per `req.user.userId`; must come after `jwtMiddleware`

## Conventions

- ES Modules, `.js` extensions required in import paths
