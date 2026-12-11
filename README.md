# ConcertX — Concert Ticket Booking System

A full-stack MERN (**MongoDB, Express, React, Node.js**) concert ticket booking platform with atomic seat holds, real-time seat status maps, JWT authentication, and booking management.

---

## Tech Stack

- **Frontend**: React 19, Vite, React Router, Axios, Lucide React
- **Backend**: Node.js, Express 5, Mongoose, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Database**: MongoDB

---

## Project Structure

```text
Project/
├── backend/
│   ├── index.js                      # Express app & server entrypoint
│   ├── package.json
│   ├── .env                          # PORT, MONGO_URI, JWT_SECRET
│   └── src/
│       ├── config/db.js              # MongoDB connection
│       ├── middleware/
│       │   └── authMiddleware.js     # JWT Bearer authentication (protect)
│       ├── models/
│       │   ├── User.js
│       │   ├── Concert.js
│       │   ├── Seat.js
│       │   └── Booking.js
│       ├── controllers/
│       │   ├── authController.js
│       │   ├── concertController.js
│       │   ├── seatController.js
│       │   ├── holdController.js
│       │   └── bookingController.js
│       ├── routes/
│       │   ├── authRoutes.js
│       │   ├── concertRoutes.js
│       │   ├── seatRoutes.js
│       │   ├── holdRoutes.js
│       │   └── bookingRoutes.js
│       └── seed.js                   # Seeds concerts, seats, demo user & booking
└── frontend/
    ├── index.html
    ├── package.json
    ├── .env                          # VITE_API_URL
    └── src/
        ├── api/
        │   ├── client.js             # Centralized Axios instance & interceptors
        │   └── services.js           # Auth, Concert, Seat, and Booking API services
        ├── context/
        │   └── AuthContext.jsx       # Session state & token verification
        ├── components/
        │   ├── Navbar.jsx
        │   ├── Footer.jsx
        │   ├── ConcertCard.jsx
        │   └── ProtectedRoute.jsx
        ├── pages/
        │   ├── HomePage.jsx
        │   ├── ConcertsPage.jsx
        │   ├── ConcertDetailsPage.jsx
        │   ├── SeatSelectionPage.jsx
        │   ├── LoginPage.jsx
        │   ├── RegisterPage.jsx
        │   ├── BookingPage.jsx
        │   └── DashboardPage.jsx
        ├── App.jsx
        ├── main.jsx
        └── index.css
```

---

## Setup & Running Locally

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** running locally on `mongodb://127.0.0.1:27017` (or update `MONGO_URI` in `backend/.env`)

### 1. Backend Setup

```bash
cd backend
npm install
```

Configure `backend/.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/concertx
JWT_SECRET=concertx_dev_secret_key
```

Seed sample concerts, seats, and a demo user:

```bash
npm run seed
```

Start the backend server:

```bash
npm run dev
```

The API will run at `http://localhost:5000`.

### 2. Frontend Setup

```bash
cd frontend
npm install
```

Configure `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend development server:

```bash
npm run dev
```

The app will run at `http://localhost:5173`.

### Demo Account (from `npm run seed`)
- **Email**: `demo@concertx.com`
- **Password**: `Password123!`

---

## Backend API Endpoints

### Health
- `GET /api/health` — Check API status

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register a new user and return JWT
- `POST /api/auth/login` — Authenticate user and return JWT
- `GET /api/auth/me` — Get current authenticated user *(Protected)*

### Concerts (`/api/concerts`)
- `GET /api/concerts` — List active concerts (supports `?search=`, `?genre=`, `?sort=`) with aggregated seat pricing & availability
- `GET /api/concerts/:id` — Get concert details with seat stats
- `POST /api/concerts` — Create a new concert *(Protected)*

### Seats & Holds (`/api/seats`, `/api/holds`)
- `GET /api/seats/:eventId` — Get seat inventory for a concert (lazily releases expired holds)
- `POST /api/seats` — Create seats for a concert *(Protected)*
- `POST /api/seats/hold` — Atomically hold an available or expired-hold seat for 5 minutes *(Protected)*
- `PATCH /api/seats/release/:seatId` — Release a held seat owned by the authenticated user *(Protected)*
- `POST /api/holds` — Alternative atomic seat-hold endpoint *(Protected)*

### Bookings (`/api/bookings`)
- `POST /api/bookings` — Confirm booking for held seats owned by the user and generate a `CX-...` reference *(Protected)*
- `GET /api/bookings` — List bookings for the authenticated user *(Protected)*
- `GET /api/bookings/:id` — Get booking details by ID or `bookingReference` *(Protected)*

---

## Frontend Pages

- **Home (`/`)**: Hero search, featured concert, trending artists, and genre-filtered upcoming shows
- **Concerts (`/concerts`)**: Full concert catalog with search, genre filter, and date/price sorting
- **Concert Details (`/concerts/:id`)**: Event banner, venue/date/time details, ticket price range, and availability
- **Seat Selection (`/concerts/:id/seats`)**: Interactive VIP/Premium/Regular seat map with `AVAILABLE`, `HELD`, `BOOKED`, `BLOCKED`, and `SELECTED` states plus a live 5-minute hold countdown
- **Booking (`/booking/:id`)**: Review held seats, price breakdown, and confirm booking with instant reference code
- **Dashboard (`/dashboard`)**: User profile, upcoming bookings, booking history, and ticket details
- **Auth (`/login`, `/register`)**: Sign in and account creation integrated with JWT authentication
