<div align="center">

# 🏨 HOTEL BOOKING AND MANAGEMENT SYSTEM

**Full-stack microservices platform powering the Hotel Booking website — built with Next.js (React) and 5 Node.js (Express) microservices.**

[![Next.js](https://img.shields.io/badge/Next.js-React-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![JWT](https://img.shields.io/badge/Auth-JWT%20%2B%20RBAC-064E4A?style=for-the-badge&logo=jsonwebtokens&logoColor=white)](#)

[Highlights](#-highlights) • [Demo](#-live-demo) • [Architecture](#-system-architecture) • [Microservices](#-microservices--ports) • [Quick Start](#-quick-start)

</div>

---

## ✨ Highlights

- **API Gateway Security:** Single edge entry point (`:8080`) handling CORS, Bearer JWT validation, header sanitization, and trusted `X-User-Id` / `X-User-Role` forwarding.
- **Database-per-Service:** Each microservice owns its own isolated database (`auth_db`, `hotel_db`, `booking_db`, `payment_db`).
- **Server-Side Pricing:** `booking-service` synchronously checks availability and calculates totals with `hotel-service`.
- **Verified Payments:** `payment-service` verifies payments with **HMAC-SHA256** before confirming the booking.
- **E2E Test Suite:** Runnable in one command via `npm run test:e2e`.

---

## 🎬 Live Demo

![MADHUPADMA Website Walkthrough](./.github/demo.gif)

---

## 🏗 System Architecture

![MADHUPADMA System Architecture](./.github/system-architecture.jpg)

---

## 📁 Project Structure

```text
Capstone_Project/
├── frontend/     # Next.js (React) UI — Port 3000
└── backend/      # 5 Node.js Express Microservices
```

---

## 🔌 Microservices & Ports

| Service | Port | Database | Purpose |
|---|---:|---|---|
| `api-gateway` | `8080` | — | Entry point (`/api/**`), CORS, JWT validation, identity header forwarding |
| `auth-service` | `8081` | `auth_db` | Auth, refresh rotation, `/api/users/me`, bcrypt + JWT |
| `hotel-service` | `8082` | `hotel_db` | Hotels, rooms, offers, availability, admin CRUD |
| `booking-service` | `8083` | `booking_db` | Booking lifecycle, sync pricing & availability check |
| `payment-service` | `8084` | `payment_db` | Payment initiate/verify, HMAC-SHA256, confirms booking |

---

## 🚀 Quick Start

```powershell
# Backend (all 5 microservices)
cd backend
npm install
npm start

# End-to-end API tests
npm run test:e2e

# Frontend
cd ../frontend
npm install
npm run dev
```

- **Frontend:** `http://localhost:3000`
- **API Gateway:** `http://localhost:8080`

