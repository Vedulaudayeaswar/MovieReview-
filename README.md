# 🎬 CineVerse — Movie Review Platform

A full-stack movie review platform built with **React**, **Three.js**, **Node.js/Express**, and **SQLite**. Features a stunning dark-themed UI with 3D particle animations, responsive design, and complete CRUD functionality for movies, reviews, and user profiles.

![Tech Stack](https://img.shields.io/badge/React-18-blue?logo=react) ![Node.js](https://img.shields.io/badge/Node.js-20-green?logo=node.js) ![Three.js](https://img.shields.io/badge/Three.js-3D-black?logo=three.js) ![SQLite](https://img.shields.io/badge/SQLite-3-blue?logo=sqlite) ![Express](https://img.shields.io/badge/Express-4-lightgrey?logo=express)

---

## ✨ Features

### Frontend

- **3D Animated Hero** — Three.js particle system with floating rings and glowing orbs
- **Framer Motion Animations** — Smooth page transitions, card hover effects, and micro-interactions
- **Responsive Design** — Mobile-first layout that works across all screen sizes
- **Browse & Filter** — Search movies by title/director/cast, filter by genre/year, sort by rating/date
- **Movie Detail Pages** — Full movie info with backdrop, poster, embedded YouTube trailers, cast list
- **Review System** — Star ratings (1-5), text reviews, like/unlike reviews
- **Watchlist** — Add/remove movies from personal watchlist
- **User Profiles** — View review history, watchlist, edit profile
- **Auth System** — Register/login with JWT, persistent sessions
- **Dark Theme UI** — Premium glassmorphism design inspired by top streaming platforms

### Backend

- **RESTful API** — Full CRUD for movies, reviews, users, and watchlists
- **JWT Authentication** — Secure token-based auth with role-based access (admin/user)
- **SQLite Database** — Zero-config persistent storage with proper schema, indexes, and foreign keys
- **Validation** — Input validation via express-validator on all endpoints
- **Rate Limiting** — API rate limiting to prevent abuse
- **Seeded Data** — 16 curated movies with posters, backdrops, trailers, and sample reviews

---

## 🛠 Tech Stack

| Layer      | Technology                                      |
| ---------- | ----------------------------------------------- |
| Frontend   | React 18, Vite, React Router v6                 |
| 3D         | Three.js, @react-three/fiber, @react-three/drei |
| Animation  | Framer Motion                                   |
| Styling    | Custom CSS with CSS Variables (dark theme)      |
| Icons      | React Icons (Feather)                           |
| HTTP       | Axios                                           |
| Backend    | Node.js, Express 4                              |
| Database   | SQLite via better-sqlite3                       |
| Auth       | JWT (jsonwebtoken), bcryptjs                    |
| Validation | express-validator                               |
| Security   | express-rate-limit, CORS, password hashing      |

---

## 📁 Project Structure

```
movie review/
├── backend/
│   ├── db/
│   │   └── database.js          # SQLite schema, seed data, initialization
│   ├── middleware/
│   │   └── auth.js              # JWT auth, optional auth, admin middleware
│   ├── routes/
│   │   ├── auth.js              # POST /register, /login, GET /me
│   │   ├── movies.js            # CRUD /movies, filtering, pagination
│   │   ├── reviews.js           # CRUD /reviews, likes
│   │   └── users.js             # Profile, watchlist endpoints
│   ├── server.js                # Express app setup
│   ├── .env                     # Environment config
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx       # Navigation with search, auth dropdown
│   │   │   ├── Footer.jsx       # Site footer
│   │   │   ├── MovieCard.jsx    # Movie card with hover effects
│   │   │   ├── HeroScene.jsx    # Three.js 3D particle scene
│   │   │   └── ReviewComponents.jsx  # Star rating, review form/card
│   │   ├── context/
│   │   │   └── AuthContext.jsx  # Auth state management (useReducer)
│   │   ├── pages/
│   │   │   ├── Home.jsx         # Hero + featured + top rated
│   │   │   ├── Browse.jsx       # Search, filter, pagination
│   │   │   ├── MovieDetail.jsx  # Full movie page with reviews
│   │   │   ├── Login.jsx        # Login form
│   │   │   ├── Register.jsx     # Registration form
│   │   │   └── Profile.jsx      # User profile with tabs
│   │   ├── api.js               # Axios API client
│   │   ├── App.jsx              # Router setup
│   │   ├── main.jsx             # App entry point
│   │   └── index.css            # Global styles
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── README.md
```

---

## 🚀 Setup & Installation

### Prerequisites

- **Node.js** v18+ (v20 recommended)
- **npm** v9+

### 1. Clone the Repository

```bash
git clone <repo-url>
cd "movie review"
```

### 2. Install Backend Dependencies

```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm install
```

### 4. Configure Environment Variables

The backend `.env` file is pre-configured:

```env
PORT=5000
JWT_SECRET=movie_review_super_secret_key_2026
NODE_ENV=development
```

> ⚠️ Change `JWT_SECRET` to a secure random string for production.

### 5. Start the Application

**Terminal 1 — Backend:**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend:**

```bash
cd frontend
npm run dev
```

### 6. Open the App

Navigate to **http://localhost:3000** in your browser.

---

## 🔑 Demo Accounts

| Role  | Email                     | Password |
| ----- | ------------------------- | -------- |
| Admin | admin@moviereview.com     | admin123 |
| User  | cinephile@moviereview.com | demo123  |

---

## 📡 API Documentation

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint       | Description       | Auth     |
| ------ | -------------- | ----------------- | -------- |
| POST   | /auth/register | Register new user | None     |
| POST   | /auth/login    | Login user        | None     |
| GET    | /auth/me       | Get current user  | Required |

### Movies

| Method | Endpoint       | Description                         | Auth     |
| ------ | -------------- | ----------------------------------- | -------- |
| GET    | /movies        | List movies (paginated, filterable) | Optional |
| GET    | /movies/genres | Get all genres                      | None     |
| GET    | /movies/:id    | Get movie details + reviews         | Optional |
| POST   | /movies        | Create movie                        | Admin    |
| PUT    | /movies/:id    | Update movie                        | Admin    |
| DELETE | /movies/:id    | Delete movie                        | Admin    |

**Query Parameters for GET /movies:**

- `page` (default: 1)
- `limit` (default: 12, max: 50)
- `search` — search title, director, cast
- `genre` — filter by genre
- `year` — filter by release year
- `rating` — minimum rating
- `sort` — `created_at | title | release_year | average_rating | total_reviews`
- `order` — `asc | desc`
- `featured` — `true` for featured only

### Reviews

| Method | Endpoint            | Description           | Auth        |
| ------ | ------------------- | --------------------- | ----------- |
| GET    | /movies/:id/reviews | Get reviews for movie | Optional    |
| POST   | /movies/:id/reviews | Submit review         | Required    |
| PUT    | /reviews/:id        | Update review         | Owner       |
| DELETE | /reviews/:id        | Delete review         | Owner/Admin |
| POST   | /reviews/:id/like   | Toggle like           | Required    |

### Users

| Method | Endpoint                      | Description           | Auth  |
| ------ | ----------------------------- | --------------------- | ----- |
| GET    | /users/:id                    | Get user profile      | None  |
| PUT    | /users/:id                    | Update profile        | Owner |
| GET    | /users/:id/watchlist          | Get watchlist         | None  |
| POST   | /users/:id/watchlist          | Add to watchlist      | Owner |
| DELETE | /users/:id/watchlist/:movieId | Remove from watchlist | Owner |

---

## 🗄 Database Schema

```sql
users (id, username, email, password, profile_picture, bio, is_admin, created_at)
movies (id, title, genre, release_year, director, cast_members, synopsis, poster_url, trailer_url, backdrop_url, average_rating, total_reviews, featured, created_at)
reviews (id, user_id→users, movie_id→movies, rating[1-5], review_text, likes, created_at, updated_at) UNIQUE(user_id, movie_id)
watchlist (id, user_id→users, movie_id→movies, added_at) UNIQUE(user_id, movie_id)
review_likes (id, user_id→users, review_id→reviews) UNIQUE(user_id, review_id)
```

Indexes on: `movies(genre)`, `movies(release_year)`, `movies(average_rating)`, `reviews(movie_id)`, `reviews(user_id)`, `watchlist(user_id)`

---

## 🎨 Design Decisions

- **Dark Theme** — Cinema-inspired deep purple/black palette with glassmorphism accents
- **Three.js Hero** — 3D particle system creates an immersive landing experience without heavy assets
- **Framer Motion** — Smooth enter/exit animations for cards, pages, and modals
- **CSS Custom Properties** — Single source of truth for colors, spacing, and typography
- **Mobile-First** — Responsive grid system with breakpoints at 600px and 768px
- **Context API** — Lightweight auth state management (no Redux overhead for this scale)
- **SQLite** — Zero-config database, perfect for development; easily swappable to PostgreSQL/MySQL
- **Proxy Config** — Vite dev proxy eliminates CORS issues during development
- **Rate Limiting** — 200 requests per 15-minute window per IP

---

## 📜 License

MIT 
made by uday easwar
