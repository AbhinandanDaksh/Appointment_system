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
