from datetime import date
from sqlalchemy.orm import Session
import models

# Reusable high-res Unsplash travel/interior photos
PHOTOS = {
    "beach": [
        "https://images.unsplash.com/photo-1499793983690-e29da59ef1c2?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1582268611958-ebfd161ef9cf?auto=format&fit=crop&w=1000&q=80",
    ],
    "cabin": [
        "https://images.unsplash.com/photo-1449158743715-0a90ebb6d2d8?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1542718610-a1d656d1884c?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1000&q=80",
    ],
    "pool": [
        "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?auto=format&fit=crop&w=1000&q=80",
    ],
    "city": [
        "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&w=1000&q=80",
        "https://images.unsplash.com/photo-1536376072261-38c75010e6c9?auto=format&fit=crop&w=1000&q=80",
    ],
}

SAMPLE_LISTINGS = [
    ("Oceanfront Villa with Private Deck", "Wake up to waves and panoramic ocean views in this airy coastal retreat.", "Goa, India", "Beachfront", "Entire villa", 185, 6, 3, 3, "Wifi,Pool,Kitchen,Air conditioning,Beach access", 4.92, "beach"),
    ("Glass A-Frame Pine Cabin", "Cozy wooden cabin tucked inside quiet pine forests with a fireplace.", "Manali, India", "Cabins", "Entire cabin", 110, 4, 2, 1, "Wifi,Fireplace,Kitchen,Mountain view,Free parking", 4.88, "cabin"),
    ("Infinity Pool Cliffside Retreat", "Architectural villa featuring a heated infinity pool overlooking the valley.", "Udaipur, India", "Amazing pools", "Entire villa", 240, 6, 3, 3, "Wifi,Pool,Hot tub,Air conditioning,Free parking", 4.96, "pool"),
    ("Minimalist Loft in SoHo", "Sun-drenched industrial loft steps away from cafes and art galleries.", "New York, USA", "City", "Entire loft", 210, 2, 1, 1, "Wifi,Workspace,Kitchen,Air conditioning,Elevator", 4.85, "city"),
    ("Malibu Sunset Beach House", "Direct sand access with floor-to-ceiling glass doors and outdoor firepit.", "Malibu, USA", "Beachfront", "Entire home", 350, 8, 4, 3, "Wifi,Beach access,Kitchen,Free parking,BBQ grill", 4.95, "beach"),
    ("Nordic Timber Lake Cabin", "Peaceful lakeside getaway with a private dock and wood-fired sauna.", "Queenstown, New Zealand", "Cabins", "Entire cabin", 165, 4, 2, 2, "Wifi,Fireplace,Kitchen,Lake access,Free parking", 4.91, "cabin"),
    ("Tropical Courtyard Pool Villa", "Lush private garden surrounding a turquoise saltwater pool.", "Bali, Indonesia", "Amazing pools", "Entire villa", 145, 4, 2, 2, "Wifi,Pool,Kitchen,Air conditioning,Patio", 4.94, "pool"),
    ("Shibuya Designer Studio", "Quiet, ultra-clean modern studio 5 minutes from Shibuya Crossing.", "Tokyo, Japan", "City", "Entire apartment", 130, 2, 1, 1, "Wifi,Workspace,Air conditioning,Washer", 4.89, "city"),
    ("Santorini Caldera Cave Suite", "Iconic whitewashed suite with a private plunge pool and sunset terrace.", "Santorini, Greece", "Luxe", "Entire suite", 320, 2, 1, 1, "Wifi,Pool,Air conditioning,Ocean view,Breakfast", 4.98, "pool"),
    ("Himalayan Cedar Treehouse", "Elevated handcrafted cabin with 360-degree valley views and stargazing deck.", "Shimla, India", "Trending", "Treehouse", 95, 2, 1, 1, "Wifi,Mountain view,Fireplace,Free parking", 4.90, "cabin"),
    ("Amalfi Lemon Grove Terrace", "Bright Mediterranean apartment surrounded by fragrant lemon trees.", "Positano, Italy", "Trending", "Entire apartment", 275, 4, 2, 2, "Wifi,Ocean view,Kitchen,Air conditioning,Patio", 4.93, "beach"),
    ("Parisian Balcony Apartment", "Classic Haussmann apartment with wrought-iron balconies and Eiffel views.", "Paris, France", "Luxe", "Entire apartment", 260, 3, 1, 1, "Wifi,Kitchen,Workspace,Elevator,Washer", 4.87, "city"),
]


def seed_database(db: Session):
    # Safety check: skip seeding if users already exist so data never duplicates
    if db.query(models.User).count() > 0:
        return

    # 1. Create 1 Guest (id=1) and 1 Host (id=2)
    guest = models.User(
        name="Aarav Sharma",
        email="guest@airbnbclone.dev",
        avatar_url="https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80",
        role="guest",
    )
    host = models.User(
        name="Maya Kapoor",
        email="host@airbnbclone.dev",
        avatar_url="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
        role="host",
    )
    db.add_all([guest, host])
    db.flush()  # Generates guest.id and host.id without closing the transaction

    # 2. Create Listings + 5 Images + 2 Reviews each
    created_listings = []
    for title, desc, loc, cat, ptype, price, guests, beds, baths, amenities, rating, photo_key in SAMPLE_LISTINGS:
        listing = models.Listing(
            host_id=host.id,
            title=title,
            description=desc,
            location=loc,
            category=cat,
            property_type=ptype,
            price_per_night=price,
            max_guests=guests,
            bedrooms=beds,
            bathrooms=baths,
            amenities=amenities,
            rating=rating,
        )
        db.add(listing)
        db.flush()
        created_listings.append(listing)

        for idx, url in enumerate(PHOTOS[photo_key]):
            db.add(models.ListingImage(listing_id=listing.id, image_url=url, display_order=idx))

        db.add_all([
            models.Review(
                listing_id=listing.id,
                user_id=guest.id,
                rating=5.0,
                comment="Spotless place, super responsive host, and the views look even better than the photos!",
            ),
            models.Review(
                listing_id=listing.id,
                user_id=host.id,
                rating=4.8,
                comment="Great location and smooth check-in. Would definitely stay here again.",
            ),
        ])

    # 3. Create 2 sample bookings so you can test "My Trips" & blocked calendar dates immediately
    db.add_all([
        models.Booking(
            listing_id=created_listings[0].id,
            guest_id=guest.id,
            check_in=date(2026, 12, 20),
            check_out=date(2026, 12, 24),
            guests_count=2,
            total_price=185 * 4,
            status="confirmed",
        ),
        models.Booking(
            listing_id=created_listings[2].id,
            guest_id=guest.id,
            check_in=date(2027, 1, 5),
            check_out=date(2027, 1, 8),
            guests_count=4,
            total_price=240 * 3,
            status="confirmed",
        ),
    ])

    db.commit()
    print("✅ Database seeded with 12 listings, photos, reviews, and sample bookings!")
