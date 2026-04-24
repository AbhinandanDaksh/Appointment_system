# Smart Appointment System

A full-stack appointment booking application with authentication, system-generated slots, and concurrency-safe booking logic.

---

## Features

- User registration and login using JWT authentication
- System-generated appointment slots with availability tracking
- Authenticated users can book appointment slots
- View and manage personal bookings ("My bookings")
- Cancel upcoming bookings (subject to business rules)
- Concurrency-safe booking (atomic slot claim with unique constraint)

### Business Rules

- One active booking per **UTC calendar day per user**
- No overlapping time ranges with the user’s other active bookings
- Cannot book **past slots**
- Cannot cancel **after the slot has started**
- Cancellation allowed only if **more than N hours before start** (configurable, default **2 hours**)

---

# Prerequisites

Make sure the following are installed:

- **Node.js** (v18 or later recommended)
- **npm**
- **MongoDB** running locally

Example MongoDB URI:

```
mongodb://localhost:27017/smart-appointments
```

---

# Repository Structure

```
Smart-Appointment-System/

Backend/        # Node.js + Express API
│
├── src/
├── package.json
└── .env

frontend/       # React (Vite) client
│
├── src/
├── package.json
└── vite.config.js
```

### Backend
Handles:
- Authentication
- Slot generation
- Booking logic
- REST API

### Frontend
Handles:
- User interface
- Authentication flow
- Viewing slots
- Booking and cancellation

---

# Environment Variables

Create a `.env` file inside the **Backend/** folder.

| Variable | Description | Example |
|--------|-------------|--------|
| PORT | Backend server port | 3001 |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/smart-appointments |
| JWT_SECRET | Secret key for JWT signing | your-secret-key |
| JWT_EXPIRES_IN | JWT token expiration time | 7d |
| CANCELLATION_MIN_HOURS_BEFORE_START | Minimum hours required before slot start to cancel | 2 |

### Security Reminder

Never commit real secrets to the repository.

Use this pattern:

```
Backend/.env.example
Backend/.env
```

Example `.env.example`:

```
PORT=3001
MONGODB_URI=mongodb://localhost:27017/smart-appointments
JWT_SECRET=your-secret
JWT_EXPIRES_IN=7d
CANCELLATION_MIN_HOURS_BEFORE_START=2
```

Add `.env` to `.gitignore`.

---

# Running the Project Locally

## 1. Start Backend

```
cd Backend
npm install
npm run dev
```

Backend API will run at:

```
http://localhost:3001/api
```

---

## 2. Start Frontend

Open another terminal:

```
cd frontend
npm install
npm run dev
```

Vite dev server usually runs at:

```
http://localhost:5173
```

The frontend dev server **proxies `/api` requests to the backend** (port 3001).

---

# Architecture

The backend follows a layered architecture:

```
Route → Controller → Service → Repository → Database
```

### Routes
Define API endpoints and connect them to controllers.

### Controllers
Handle request validation and send responses.

### Services
Contain core business logic such as:
- booking validation
- slot availability checks
- cancellation rules

### Repositories
Handle database operations using **Mongoose models**.

---

### Additional Patterns

- **Centralized API responses** for consistent success/error formatting
- **AppError class** for structured error handling
- **Global error middleware** for catching runtime errors
- **Slot seeding on startup** to automatically generate appointment slots

---

### Time Handling

All **calendar-day booking rules use UTC** to ensure consistent behavior across timezones.

---

# API Overview

| Method | Endpoint | Description |
|------|----------|-------------|
| POST | /api/auth/register | Register a new user |
| POST | /api/auth/login | Authenticate user and return JWT |
| GET | /api/slots | Get available appointment slots |
| POST | /api/bookings | Book an appointment slot (auth required) |
| GET | /api/bookings/me | Get logged-in user bookings |
| DELETE | /api/bookings/:id | Cancel a booking (auth required) |

---

# Assumptions & Limitations

- Booking limits are calculated using **UTC calendar days**
- MongoDB must be running locally during development
- Automated tests and Docker setup are **not included**
- Appointment slots are **generated automatically when the backend starts**

---

# Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- bcrypt
- jsonwebtoken
- zod

### Frontend
- React (Vite)
- React Router
- Tailwind CSS
- Axios

---
