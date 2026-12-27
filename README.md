# SINVERSE DOOMSDAY
**THE WORLD ENDS. THE SINVERSE BEGINS.**

Full-stack event platform for **SINVERSE DOOMSDAY** powered by **MongoDB Atlas**, **Express.js**, **TypeScript**, and **Next.js** (with zero Supabase dependencies).

## Architecture

- `/backend` — Node.js + Express + TypeScript REST API, Mongoose ODM, Zod validation, JWT HTTP-only cookie auth with refresh token rotation, Cloudinary media uploads, Razorpay orders/webhooks, QR pass generation, Nodemailer, and Swagger UI (`/api/docs`).
- `/frontend` — Next.js App Router + React + TypeScript + Tailwind CSS + Framer Motion + Lucide React with emerald-green apocalypse branding.

## Quick Start (Local Development)

### 1. Backend
```bash
cd backend
cp .env.example .env   # Fill in MONGODB_URI, JWT secrets, Cloudinary, Razorpay, SMTP
npm install
npm run seed           # Seeds events, pricing, settings, announcements, and admin accounts
npm run dev            # Starts API on http://localhost:5000 (Swagger at /api/docs)
```

### 2. Frontend
```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev            # Starts Next.js on http://localhost:3000
```

### 3. Run Automated Tests
```bash
cd backend
npm test
```

## Production Deployment Guide

1. **MongoDB Atlas**:
   - Use a dedicated least-privilege database user.
   - Restrict Network Access to your backend server's egress IPs.
   - Enable automated Atlas cloud backups.
   - Ensure replica set / Atlas cluster is used so multi-document transactions are active.
2. **Backend (Railway / Fly.io / Netlify Functions / VM)**:
   - Build command: `npm run build`
   - Start command: `npm start`
   - Set `NODE_ENV=production`, `FRONTEND_URL=https://your-frontend-domain.com`, strong `JWT_ACCESS_SECRET` & `JWT_REFRESH_SECRET`, `MONGODB_URI`, `CLOUDINARY_*`, `RAZORPAY_*`, and `SMTP_*`.
   - Configure Razorpay Dashboard webhook URL to `https://your-api-domain.com/api/payments/webhook` with `RAZORPAY_WEBHOOK_SECRET`.
3. **Frontend (Vercel / Netlify)**:
   - Set `NEXT_PUBLIC_API_URL=https://your-api-domain.com/api`.
   - Build command: `npm run build`.
