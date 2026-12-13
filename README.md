# 🏡 Nestaway — Full-Stack Vacation Rental Marketplace

**Nestaway** is a modern, full-stack Airbnb-inspired vacation rental platform built with **Next.js (TypeScript)**, **Tailwind CSS**, and **FastAPI (SQLite + SQLAlchemy)**. It supports both **Guest** and **Host** workflows end-to-end, complete with an interactive split-screen map, real-time availability blocking, mocked checkout, multi-currency conversion, and dark mode.

---

## 🌐 Live Demo

* **Frontend (Vercel):** `https://your-nestaway-app.vercel.app` *(update after deploy)*
* **Backend API (Render):** `https://your-nestaway-api.onrender.com` *(update after deploy)*
* **Interactive API Docs (Swagger UI):** `https://your-nestaway-api.onrender.com/docs` *(update after deploy)*

---

## ✨ Key Features

### Guest Experience
* **Explore & Smart Filtering:** Search by destination, filter by category, property type, price range, and guest count, with pagination.
* **Split-Screen Interactive Map (Leaflet + OpenStreetMap):** Displays custom price pins with clickable photo popups and **live bounding-box filtering** as you pan or zoom the map.
* **Listing Detail Page:** 5-photo bento gallery, amenities grid, Superhost & Identity Verified badges, and an interactive calendar that blocks already-booked dates.
* **Booking & Mocked Checkout:** Dynamic nightly price + 12% service fee calculation, server-side **double-booking prevention**, and a sleek *"Confirm and pay"* demo checkout modal.
* **Reviews & Live Rating Aggregation:** Guests can submit star ratings and comments that persist to SQLite and automatically recalculate the listing's average rating.
* **My Trips & Wishlists:** View upcoming reservations, cancel bookings, and save/unsave favorite stays with heart toggles.

### Host Experience
* **One-Click Role Switcher:** Instantly toggle between **Guest Mode (Aarav Sharma)** and **Host Mode (Maya Kapoor)** from the Navbar.
* **Host Dashboard:** Create, edit, and delete property listings, and monitor incoming guest reservations.

### Polish & Bonus Features
* **Global Currency Switcher:** Switch between **`$ USD`**, **`₹ INR`** (with Indian comma formatting), and **`€ EUR`** from the Navbar Globe menu.
* **Dark / Light Mode:** Smooth theme toggle persisted in `localStorage`.
* **Custom Brand & Micro-Animations:** Custom Nestaway SVG branding/favicon, card hover lift & carousel animations, and non-blocking toast notifications.
* **Thoughtful Placeholders:** *"Contact Host"* messaging modal and *"Identity Verification"* UI states clearly marked as Coming Soon.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, Lucide Icons, React Day Picker, Leaflet / OpenStreetMap |
| **Backend** | FastAPI, Python, SQLAlchemy ORM, Pydantic, Uvicorn |
| **Database** | SQLite (`airbnb.db`) with automatic seeding (`seed.py`) |
| **Deployment** | Vercel (Frontend), Render (Backend) |

---

## 🗄️ Database Schema

The relational SQLite schema includes 6 core tables:
1. **`users`** — Guest and Host profiles (`id`, `name`, `email`, `role`, `avatar_url`).
2. **`listings`** — Property details, coordinates (`latitude`, `longitude`), pricing, amenities, category, and average `rating`.
3. **`listing_images`** — Ordered multi-photo galleries per listing.
4. **`bookings`** — Check-in/check-out dates, guest count, total price, and status (`confirmed` / `cancelled`).
5. **`reviews`** — User ratings (`1–5`) and comments linked to listings.
6. **`wishlists`** — Unique `(user_id, listing_id)` saved stays.

---

## 🔌 Core API Endpoints

* **Listings:** `GET /listings` (search, filter, paginate), `GET /listings/{id}`, `POST /listings`, `PUT /listings/{id}`, `DELETE /listings/{id}`
* **Reviews:** `POST /listings/{id}/reviews`
* **Bookings:** `GET /listings/{i
