# 📸 Mirela Cohen - Photography Courses

## About
Full-stack e-commerce platform for digital photography courses, built end-to-end from planning to deployment. Features secure JWT authentication and a complete course purchase flow.

## ✨ Features
- User registration, login & role-based access (JWT)
- Course catalog, shopping cart & digital course purchases
- Payments with PayPal: course access is granted only after a verified capture
- Pending payments are verified with PayPal: paid orders are completed and abandoned ones are cancelled
- AI course assistant ("Cheese", powered by Claude) that recommends courses from the live catalog to logged-in users, with a per-user rate limit
- Personal area with editable details and purchase history
- Admin panel with a dashboard (monthly revenue chart, recent orders, quick actions) and search and filters for users and courses
- Signed direct browser uploads to Cloudinary, with server-side URL validation
- Lesson player for free and purchased courses (Vimeo / YouTube)
- Time-limited course sales with a discount and end date
- Student gallery, banner and about page images, FAQ and graduate recommendations, managed by the admin
- Contact form with message management in the admin panel
- Email login with automatic session renewal
- RESTful API with Express & Mongoose (MongoDB)
- Responsive UI built with React, Redux & React Router

## 🌐 Live Demo
[https://photography-courses-client.vercel.app/](https://photography-courses-client.vercel.app/)

> The server is on Render's free tier and sleeps when idle, so the first load may take up to a minute.

### 💳 Try a purchase
Payments run on PayPal Sandbox, so no real money is charged.
1. Sign up on the site and add a course to the cart
2. At checkout, click the PayPal button and log in with this test buyer account:
   - **Email:** `sb-8osj453550709@personal.example.com`
   - **Password:** `4_'y9Y4)`
3. Approve the payment. The course appears under "My Courses"

## 🛠️ Technologies
- **Frontend:** React 19 · Vite · Redux Toolkit · React Router v7 · Axios · CSS Modules · Swiper · PayPal JS SDK · Cloudinary
- **Backend:** Node.js · Express 5 · Mongoose (MongoDB) · JWT · bcrypt · Cloudinary · PayPal REST API · Claude API · Zod
- **Deployment:** Vercel (client) · Render (server)

## 📁 Project Structure
```
photography-courses/
├── client/src/
│   ├── pages/        # Site pages (admin/ for the management panel)
│   ├── components/   # Reusable components
│   ├── layout/       # Header and Footer
│   ├── api/          # Axios calls to the server
│   ├── redux/        # Store and slices
│   ├── constants/    # Shared constant values
│   └── css/          # CSS Modules
└── server/
    ├── app.js        # Entry point: express, DB, CORS, routers
    ├── routers/      # API route definitions
    ├── controllers/  # Request handling
    ├── services/     # Logic shared between controllers
    ├── models/       # Mongoose schemas
    └── middlewares/  # Authentication, admin authorization and rate limiting
```

## 🔌 API Routes
`/users` · `/courses` · `/categories` · `/shoppingCarts` · `/orders` · `/payments` · `/faq` · `/media` · `/contactMessages` · `/siteImages` · `/recommendations` · `/assistant`

## 🚀 Getting Started

```bash
git clone https://github.com/st0533168114-dev/photography-courses.git
cd photography-courses
```

### Server
```bash
cd server
cp .env.example .env
npm install
npm start              # http://localhost:1234
```

| Variable | Description |
|---|---|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing tokens |
| `PORT` | Server port (default `1234`) |
| `CLOUDINARY_URL` | `cloudinary://<api_key>:<api_secret>@<cloud_name>` |
| `PAYPAL_CLIENT_ID` | PayPal REST app client ID |
| `PAYPAL_CLIENT_SECRET` | PayPal REST app secret |
| `PAYPAL_API_BASE` | `https://api-m.sandbox.paypal.com` (sandbox) or `https://api-m.paypal.com` (live) |
| `ANTHROPIC_API_KEY` | Claude API key for the course assistant; without it only the assistant is unavailable |

### Client
```bash
cd client
cp .env.example .env
npm install
npm run dev            # http://localhost:5173
```

| Variable | Description |
|---|---|
| `VITE_API_URL` | Server address, e.g. `http://localhost:1234` |
| `VITE_CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `VITE_CLOUDINARY_API_KEY` | Cloudinary API key (public) |
| `VITE_PAYPAL_CLIENT_ID` | Same value as the server's `PAYPAL_CLIENT_ID` |
