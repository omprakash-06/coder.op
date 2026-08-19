# coder.op

Ek fullstack e-commerce application — React (Vite) frontend aur Node.js/Express backend ke saath, MongoDB database, Cloudinary image storage, aur Razorpay payment integration ke sath. Teen roles support karta hai: **Buyer**, **Seller**, aur **Admin**.

# Live link - https://coder-op.vercel.app/

## ✨ Features

- **Authentication** — JWT-based login/register (access + refresh tokens), password update, account deletion, multi-device logout
- **Buyer** — product browsing, cart management, checkout, order history, order tracking/cancellation, address management
- **Seller** — seller application/onboarding (admin approval required), product CRUD with image upload, order fulfillment, dashboard stats
- **Admin** — seller approval workflow, category management, order oversight, admin dashboard
- **Payments** — Razorpay order creation & payment verification
- **Media** — image uploads via Multer + Cloudinary
- **Security** — rate limiting on auth routes, role-based route protection (`isLoggedIn`, `isSeller`, `isAdmin`)

## 🛠️ Tech Stack

**Frontend**
- React 19 + Vite
- React Router v7
- Tailwind CSS v4
- Axios
- Lucide Icons

**Backend**
- Node.js + Express 5
- MongoDB + Mongoose
- JWT (`jsonwebtoken`) for auth
- Bcrypt for password hashing
- Cloudinary + Multer for file uploads
- Razorpay for payments
- Zod for validation
- express-rate-limit

## 📁 Project Structure

```
coder.op-main/
├── backend/
│   ├── app.js                  # Express app entry point
│   └── src/
│       ├── config/             # DB, Cloudinary, Razorpay setup
│       ├── controllers/        # Route handlers (auth, product, order, admin, ...)
│       ├── middleware/         # Auth guards, rate limiter, upload
│       ├── models/             # Mongoose schemas
│       ├── routes/             # API route definitions
│       ├── utils/              # Helpers (address schema, cloudinary upload)
│       └── validators/         # Zod validation schemas
└── frontend/
    └── src/
        ├── assets/              # Icons/images
        ├── components/          # Reusable UI components
        ├── context/             # Auth, Cart, Admin context providers
        ├── layouts/             # App/Admin/Seller layouts
        ├── pages/               # Route-level pages (auth, buyer, seller, admin)
        ├── routes/              # Protected/public route wrappers
        ├── services/            # Axios instance & API calls
        └── utils/               # Razorpay checkout helpers, error handling
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB instance (local ya [MongoDB Atlas](https://www.mongodb.com/atlas))
- Cloudinary account
- Razorpay account

### 1. Clone the repository

```bash
git clone <repo-url>
cd coder.op-main
```

### 2. Backend Setup

```bash
cd backend
npm install
```

`backend` folder me `.env` file banao aur ye variables set karo:

```env
NODE_ENV=development
MONGO_URL=your_mongodb_connection_string
FRONTEND_URL=http://localhost:5173

JWT_ACCESS_TOKEN=your_jwt_access_secret
JWT_REFRESH_TOKEN=your_jwt_refresh_secret

ADMIN_SECRET_KEY=your_admin_registration_secret

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Backend start karo:

```bash
npm start
```

Server `http://localhost:3000` par chalega. Health check: `GET /health`.

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend `http://localhost:5173` (Vite default) par chalega.

> Note: Frontend ke API calls ke liye backend URL `frontend/src/services/axios.js` me configure/verify kar lein.

## 📡 API Overview

| Base Route      | Description                              |
|------------------|-------------------------------------------|
| `/api/auth`      | Register, login, logout, refresh token, profile, password |
| `/api/seller`    | Seller application, profile, orders, dashboard stats |
| `/api/product`   | Product CRUD, listing, details |
| `/api/category`  | Category CRUD |
| `/api/buyer`     | Address, cart operations |
| `/api/admin`     | Admin auth, seller approvals, all orders |
| `/api/order`     | Order creation, payment verification, order history/cancellation |
| `/health`        | Health check endpoint |

## 🧩 Scripts

**Backend** (`backend/package.json`)
```bash
npm start     # starts the Express server (app.js)
```

**Frontend** (`frontend/package.json`)
```bash
npm run dev       # start Vite dev server
npm run build      # production build
npm run preview    # preview production build
npm run lint        # run oxlint
```

## 🤝 Contributing

Issues aur pull requests welcome hain. Bade changes ke liye pehle ek issue open karein discuss karne ke liye.

## 📄 License

ISC (backend `package.json` ke mutabik). Zaroorat ho to license explicitly add kar sakte hain.
