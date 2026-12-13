<div align="center">

# 🏡 Nestaway
### Your next stay, just a few clicks away.

**A full-stack vacation rental marketplace inspired by Airbnb — built with Next.js, TypeScript, and FastAPI.**

<p>
  <img src="https://img.shields.io/badge/Next.js-App_Router-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/TypeScript-Strongly_Typed-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-Styling-06B6D4?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/SQLite-Database-003B57?logo=sqlite&logoColor=white" alt="SQLite" />
</p>

<p>
  <a href="#-overview">Overview</a> •
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-api">API</a>
</p>

</div>

---

## 🌟 Overview

**Nestaway** is a modern, full-stack vacation rental marketplace that brings together guests searching for memorable stays and hosts managing their properties. The application features an intuitive discovery experience, interactive map-based search, listing management, booking workflows, reviews, wishlists, and a polished responsive interface.

Built with a **Next.js frontend** and a **FastAPI REST backend**, Nestaway demonstrates end-to-end application development, relational data modeling, API integration, and practical marketplace workflows.

> **Project note:** Checkout and selected identity/contact flows are demo experiences. They are not connected to real payment processing or identity verification.

## ✨ Features

### 🧳 Guest Experience
- **Destination discovery & filtering** — Search stays by destination and refine results by category, property type, price range, and guest count.
- **Interactive map search** — Leaflet and OpenStreetMap power a split-screen map with custom price pins, photo popups, and bounding-box filtering as the map moves.
- **Detailed property pages** — Explore photo galleries, amenities, host badges, ratings, and booking calendars.
- **Availability-aware booking** — View blocked dates and reserve available stays with server-side double-booking prevention.
- **Demo checkout** — Dynamic nightly pricing with a 12% service fee and a “Confirm and pay” demo modal.
- **Reviews & ratings** — Submit star ratings and comments, with listing averages recalculated from persisted reviews.
- **Trips & wishlists** — Review upcoming reservations, cancel bookings, and save or remove favorite properties.

### 🏠 Host Experience
- **Host dashboard** — Manage property listings and monitor guest reservations.
- **Listing management** — Create, edit, and delete property listings.
- **Guest / Host role switcher** — Switch between Guest Mode (Aarav Sharma) and Host Mode (Maya Kapoor) through the navigation bar.

### 🎨 UI & Product Polish
- **Multi-currency display** — Switch between USD, INR (Indian comma formatting), and EUR.
- **Dark and light themes** — Theme preference persists using `localStorage`.
- **Responsive design** — A modern interface designed for a range of screen sizes.
- **Custom branding & motion** — Nestaway SVG branding, card hover effects, carousel animations, and toast notifications.
- **Coming-soon UI states** — Contact Host and Identity Verification experiences are clearly presented as placeholders.

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js App Router, React, TypeScript |
| **Styling & UI** | Tailwind CSS, Lucide Icons, React Day Picker |
| **Maps** | Leaflet, OpenStreetMap |
| **Backend** | FastAPI, Python, Pydantic, SQLAlchemy ORM, Uvicorn |
| **Database** | SQLite (`airbnb.db`) |
| **Data initialization** | `seed.py` |
| **Deployment (planned/configured)** | Vercel (frontend), Render (backend) |

## 🗃️ Database Design

Nestaway uses a relational SQLite database with six core tables:

| Table | Purpose |
|---|---|
| `users` | Guest and host profiles, including name, email, role, and avatar |
| `listings` | Property details, coordinates, pricing, amenities, category, and rating |
| `listing_images` | Ordered image galleries associated with listings |
| `bookings` | Reservation dates, guest count, total price, and booking status |
| `reviews` | Listing reviews with a 1–5 star rating and comment |
| `wishlists` | Saved stays with a unique `(user_id, listing_id)` relationship |

## 🔌 API

The FastAPI backend exposes REST endpoints for listing management, bookings, reviews, and wishlists.

### Listings
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/listings` | Search, filter, and paginate listings |
| `GET` | `/listings/{id}` | Retrieve listing details |
| `POST` | `/listings` | Create a listing |
| `PUT` | `/listings/{id}` | Update a listing |
| `DELETE` | `/listings/{id}` | Delete a listing |

### Additional API groups
- **Reviews:** `POST /listings/{id}/reviews`
- **Bookings:** Booking retrieval, creation, and cancellation workflows
- **Wishlists:** Save and remove favorite listings

> For the complete endpoint list and request schemas, run the backend and open the interactive Swagger documentation at `/docs`.

## 🚀 Getting Started

Follow these steps to run Nestaway locally.

### Prerequisites

- Node.js and npm
- Python 3.10+ (or the version compatible with your backend dependencies)
- Git

### 1. Clone the repository

```bash
git clone https://github.com/rbbsht2307/nestaway-airbnb-clone.git
cd nestaway-airbnb-clone
```

### 2. Set up the frontend

```bash
cd frontend
npm install
npm run dev
```

The Next.js development server will typically be available at:

`http://localhost:3000`

### 3. Set up the backend

Open a second terminal from the repository root:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.\.venv\Scripts\Activate.ps1
```

**macOS / Linux**
```bash
source .venv/bin/activate
```

Install backend dependencies:

```bash
pip install -r requirements.txt
```

Start the FastAPI server (adjust the module name if your entry file differs):

```bash
uvicorn main:app --reload
```

The API will typically be available at:

`http://localhost:8000`

Interactive API documentation:

`http://localhost:8000/docs`

> Ensure the backend's database initialization and seed script are configured for your local setup. If your backend entry file or folder layout differs, update the command accordingly.

## ⚙️ Configuration

If the frontend needs to connect to a separately running backend, configure the API base URL using the environment variable expected by your application.

Example `.env.local` (use the exact variable name your code reads):

```env
# Example only — replace with your project's actual variable name
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Do not commit secret keys, credentials, or private environment files.

## 📸 Screenshots

Add screenshots or GIFs of your application here to make the repository easier to explore.

| Explore stays | Listing details |
|---|---|
| _Add screenshot: search and map view_ | _Add screenshot: property details and gallery_ |

| Host dashboard | Trips & wishlists |
|---|---|
| _Add screenshot: host listing management_ | _Add screenshot: guest reservations and saved stays_ |

## 🗺️ Roadmap

Potential improvements for future iterations:

- [ ] Integrate a real payment provider
- [ ] Implement production-ready authentication and authorization
- [ ] Complete host–guest messaging
- [ ] Add identity verification
- [ ] Expand automated testing and CI
- [ ] Deploy and document production URLs

## 🤝 Contributing

Suggestions and improvements are welcome.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push the branch: `git push origin feature/your-feature`
5. Open a Pull Request.

## 👨‍💻 Author

**Rhythm Bisht**

- GitHub: [@rbbsht2307](https://github.com/rbbsht2307)

---

<div align="center">

**Built with ❤️ using Next.js and FastAPI**

⭐ If you find this project interesting, consider giving the repository a star!

</div>
