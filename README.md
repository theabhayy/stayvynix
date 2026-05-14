# ✦ Stayvynix — AI-Powered Premium Travel Platform

> A production-level MERN stack travel & stay booking platform. Airbnb-inspired but rebuilt for the modern era with AI matchmaking, collaborative Travel Circles, real-time features, and a stunning premium UI.

![Stayvynix](https://img.shields.io/badge/Stayvynix-v1.0.0-6366f1?style=for-the-badge)
![Stack](https://img.shields.io/badge/Stack-MERN-10b981?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-f59e0b?style=for-the-badge)

---

## 🚀 Quick Start

### Prerequisites
- Node.js ≥ 18 (v20.11+ recommended)
- MongoDB Atlas account (free tier works)
- Git

### 1. Clone & Install

```bash
# Server
cd stayvynix/server
npm install

# Client
cd ../client
npm install
```

### 2. Configure Environment

Copy `server/.env` and fill in your credentials:

```bash
cp server/.env server/.env.local
```

**Required credentials:**
| Variable | Where to get it |
|---|---|
| `MONGO_URI` | [MongoDB Atlas](https://cloud.mongodb.com) → Connect |
| `STRIPE_SECRET_KEY` | [Stripe Dashboard](https://dashboard.stripe.com) → Developers |
| `CLOUDINARY_*` | [Cloudinary Console](https://cloudinary.com) → Dashboard |
| `GOOGLE_CLIENT_ID/SECRET` | [Google Cloud Console](https://console.cloud.google.com) → OAuth 2.0 |
| `OPENAI_API_KEY` | [OpenAI Platform](https://platform.openai.com) → API Keys |

> **Note:** AI features work with mock data if `OPENAI_API_KEY` is not set. All other features work without API keys for local dev.

### 3. Start Development Servers

```bash
# Terminal 1 — Backend
cd server
npm run dev
# → http://localhost:5000

# Terminal 2 — Frontend
cd client
npm run dev
# → http://localhost:5173
```

---

## 🏗️ Architecture

```
stayvynix/
├── server/              # Node.js + Express API
│   └── src/
│       ├── config/      # DB, Cloudinary, Stripe, Passport
│       ├── controllers/ # Route handlers (auth, property, booking, AI, circles, user)
│       ├── middleware/  # Auth, rate limiting, error handler, uploads
│       ├── models/      # Mongoose schemas (User, Property, Booking, Review, TravelCircle, ...)
│       ├── routes/      # Express routers
│       ├── services/    # Email service with HTML templates
│       └── socket/      # Socket.IO realtime handlers
└── client/              # React + Vite frontend
    └── src/
        ├── components/  # UI components (Navbar, PropertyCard, AuthModal, AIAssistant, ...)
        ├── pages/       # Route-level pages
        ├── store/       # Zustand state (auth, ui)
        ├── lib/         # Axios client, Socket.IO client
        └── index.css    # Full design system
```

---

## ✨ Features

### Core Platform
- 🔐 JWT + Refresh Token auth with Google OAuth
- 👥 Role-based access: Guest / Host / Admin
- 🏡 Full property CRUD with Cloudinary image uploads
- 📅 Booking system with Stripe payments & webhooks
- ⭐ Reviews with category ratings & host responses
- ❤️ Wishlist management
- 💬 Real-time messaging (Socket.IO)
- 🔔 Real-time notifications
- 💰 Loyalty points & tier system (Explorer → Voyager → Elite)

### 🤖 AI Stay Matchmaking Engine
Multi-step animated quiz → GPT-4o-powered property recommendations with:
- Mood & travel purpose matching
- Budget optimization
- Environment preferences
- AI match scores (85-99%) + personalized explanations
- Mock fallback if OpenAI key not configured

### 👥 Travel Circles
Collaborative group trip planning with:
- Create circles, invite via email or share link
- Vote on properties (yes/no/maybe) with real-time score updates
- Expense splitting (equal/custom) with balance sheet
- Shared drag-and-drop itinerary builder
- Real-time group chat

### 🎨 Premium UI/UX
- Dark/Light mode with CSS variables
- Glassmorphism effects (backdrop-filter)
- Animated hero with parallax orbs
- Framer Motion page transitions & micro-animations
- Skeleton loaders on all data fetches
- Fully responsive (mobile bottom nav, tablet, desktop)
- Google Fonts: Outfit (headings) + Inter (body)

---

## 📡 API Reference

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/google` | Google OAuth |
| GET | `/api/properties` | List with filters |
| GET | `/api/properties/featured` | Featured properties |
| POST | `/api/properties` | Create listing (Host) |
| POST | `/api/bookings` | Create booking + Stripe |
| POST | `/api/bookings/webhook` | Stripe webhook |
| POST | `/api/ai/matchmaking` | AI Stay Matchmaking |
| POST | `/api/ai/assistant` | AI Travel Assistant chat |
| GET | `/api/circles` | My Travel Circles |
| POST | `/api/circles/:id/vote` | Vote on property |
| POST | `/api/circles/:id/expenses` | Add expense |
| GET | `/api/users/host/analytics` | Host earnings dashboard |
| GET | `/api/admin/stats` | Admin platform stats |

---

## 🚢 Deployment

### Backend → Render
1. Connect GitHub repo
2. Set Build Command: `npm install`
3. Set Start Command: `node src/index.js`
4. Add all `.env` variables

### Frontend → Vercel
1. Connect GitHub repo → `client/` directory
2. Framework: Vite
3. Add env: `VITE_API_URL=https://your-render-url.onrender.com`
4. Update `vite.config.js` proxy target

### Database → MongoDB Atlas
1. Create free cluster
2. Add IP: `0.0.0.0/0` (allow all)
3. Copy connection string → `MONGO_URI`

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Zustand, TanStack Query, Framer Motion |
| Styling | Vanilla CSS with custom design system |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Auth | JWT, Refresh Tokens, Passport.js, Google OAuth |
| Payments | Stripe PaymentIntents + Webhooks |
| Images | Cloudinary + Multer |
| Realtime | Socket.IO |
| AI | OpenAI GPT-4o-mini |
| Email | Nodemailer with HTML templates |
| Validation | Express-validator (server), Zod + React Hook Form (client) |
| Security | Helmet, CORS, Rate limiting, MongoSanitize, XSS-clean |

---

Made with ✦ by Stayvynix
