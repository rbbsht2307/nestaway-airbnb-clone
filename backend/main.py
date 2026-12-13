from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models
models.Base.metadata.create_all(bind=engine)
from database import engine, SessionLocal
from seed import seed_database
from routers import listings
# Auto-seed database if empty (also keeps your deployed app populated on Render/Railway!)
db = SessionLocal()
try:
    seed_database(db)
finally:
    db.close()

from routers import listings, bookings, wishlists






app=FastAPI(title="Airbnb Clone API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(listings.router)
app.include_router(listings.router)
app.include_router(bookings.router)
app.include_router(wishlists.router)
@app.get("/health")
def health_check():
    return {"status": "ok", "message":"Airbnb backend is live"}