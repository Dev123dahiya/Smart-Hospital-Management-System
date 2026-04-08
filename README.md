# Smart Hospital Management System

A MERN starter for a hospital workflow project with authentication, appointment booking, prescriptions, medical reports, emergency alerts, analytics, and billing records.

## Tech Stack

- MongoDB
- Express.js
- React + Vite
- Node.js
- Socket.io
- JWT Authentication
- Cloudinary-ready medical report uploads
- Recharts analytics

## Features Included

- Role-based login for admin, doctor, and patient
- Patient registration and medical profile management
- Appointment booking with live queue numbers
- Doctor prescription creation
- Medical report upload and history tracking
- Emergency alerts with Socket.io broadcasts
- Analytics dashboard with appointment trends and revenue
- Payment record flow with Stripe or Razorpay integration point

## Setup

1. Run `npm install`
2. Copy `server/.env.example` to `server/.env`
3. Copy `client/.env.example` to `client/.env`
4. Start MongoDB locally
5. Run `npm run seed`
6. Run `npm run dev`

## Demo Credentials

- Admin: `admin@hospital.com` / `123456`
- Doctor: `doctor@hospital.com` / `123456`
- Patient: `patient@hospital.com` / `123456`

## Deployment

Recommended setup:

- MongoDB Atlas for the database
- Render Web Service for the backend API
- Render Static Site for the frontend

Files already prepared for deployment:

- `render.yaml`
- `server/.env.example`
- `client/.env.example`

### Render Environment Variables

Backend:

- `MONGO_URI`
- `JWT_SECRET`
- `CLIENT_URL`

Frontend:

- `VITE_API_URL`
- `VITE_SOCKET_URL`

### Deploy Flow

1. Push this project to GitHub.
2. Create a free MongoDB Atlas cluster and copy its connection string.
3. In Render, create services from `render.yaml`.
4. Deploy the backend first and copy its `.onrender.com` URL.
5. Set frontend vars:
   - `VITE_API_URL=https://your-backend-url.onrender.com/api`
   - `VITE_SOCKET_URL=https://your-backend-url.onrender.com`
6. Set backend `CLIENT_URL` to your frontend Render URL.
7. Redeploy both services.
