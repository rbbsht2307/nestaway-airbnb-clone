import math
from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_
from database import get_db
import models
import schemas

router = APIRouter(prefix="/listings", tags=["Listings"])

DEFAULT_PHOTO = "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80"


# 1. GET /listings — Explore, Search, Filters & Pagination
@router.get("", response_model=schemas.PaginatedListings)
def get_listings(
    location: Optional[str] = None,
    category: Optional[str] = None,
    property_type: Optional[str] = None,
    amenity: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    guests: Optional[int] = None,
    check_in: Optional[date] = None,
    check_out: Optional[date] = None,
    host_id: Optional[int] = None,
    page: int = Query(1, ge=1),
    limit: int = Query(8, ge=1, le=50),
    db: Session = Depends(get_db),
):

    query = db.query(models.Listing).options(joinedload(models.Listing.images))

    if location:
        query = query.filter(models.Listing.location.ilike(f"%{location}%"))
    if category and category.lower() != "all":
        query = query.filter(models.Listing.category.ilike(category))
    if property_type and property_type.lower() != "all":
        query = query.filter(models.Listing.property_type.ilike(f"%{property_type}%"))
    if amenity:
        query = query.filter(models.Listing.amenities.ilike(f"%{amenity}%"))
    if min_price is not None:
        query = query.filter(models.Listing.price_per_night >= min_price)
    if max_price is not None:
        query = query.filter(models.Listing.price_per_night <= max_price)
    if guests is not None:
        query = query.filter(models.Listing.max_guests >= guests)
    if host_id is not None:
        query = query.filter(models.Listing.host_id == host_id)

    # Exclude listings that already have a confirmed overlapping booking
    if check_in and check_out:
        if check_out <= check_in:
            raise HTTPException(status_code=400, detail="check_out must be after check_in")
        booked_ids = (
            db.query(models.Booking.listing_id)
            .filter(
                and_(
                    models.Booking.status == "confirmed",
                    models.Booking.check_in < check_out,
                    models.Booking.check_out > check_in,
                )
            )
            .subquery()
        )
        query = query.filter(~models.Listing.id.in_(booked_ids))

    total = query.count()
    total_pages = max(1, math.ceil(total / limit))
    items = query.order_by(models.Listing.id.desc()).offset((page - 1) * limit).limit(limit).all()

    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": total_pages,
    }


# 2. GET /listings/{id} — Full Listing Detail Page
@router.get("/{listing_id}", response_model=schemas.ListingDetailOut)
def get_listing_detail(listing_id: int, db: Session = Depends(get_db)):
    listing = (
        db.query(models.Listing)
        .options(
            joinedload(models.Listing.images),
            joinedload(models.Listing.host),
            joinedload(models.Listing.reviews).joinedload(models.Review.user),
        )
        .filter(models.Listing.id == listing_id)
        .first()
    )
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")
    return listing


# 3. POST /listings — Host Creates a Listing
@router.post("", response_model=schemas.ListingOut, status_code=201)
def create_listing(payload: schemas.ListingCreate, db: Session = Depends(get_db)):
    data = payload.model_dump(exclude={"image_urls"})
    listing = models.Listing(**data)
    db.add(listing)
    db.flush()

    urls = payload.image_urls if payload.image_urls else [DEFAULT_PHOTO]
    for idx, url in enumerate(urls):
        if url.strip():
            db.add(models.ListingImage(listing_id=listing.id, image_url=url.strip(), display_order=idx))

    db.commit()
    db.refresh(listing)
    return listing


# 4. PUT /listings/{id} — Host Edits a Listing
@router.put("/{listing_id}", response_model=schemas.ListingOut)
def update_listing(listing_id: int, payload: schemas.ListingUpdate, db: Session = Depends(get_db)):
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    updates = payload.model_dump(exclude_unset=True, exclude={"image_urls"})
    for key, value in updates.items():
        setattr(listing, key, value)

    if payload.image_urls is not None:
        db.query(models.ListingImage).filter(models.ListingImage.listing_id == listing_id).delete()
        for idx, url in enumerate(payload.image_urls):
            if url.strip():
                db.add(models.ListingImage(listing_id=listing.id, image_url=url.strip(), display_order=idx))

    db.commit()
    db.refresh(listing)
    return listing


# 5. DELETE /listings/{id} — Host Deletes a Listing
@router.delete("/{listing_id}")
def delete_listing(listing_id: int, db: Session = Depends(get_db)):
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    db.delete(listing)
    db.commit()
    return {"message": "Listing deleted successfully"}
# 6. POST /listings/{id}/reviews — Leave a review & recalculate average rating
@router.post("/{listing_id}/reviews", response_model=schemas.ReviewOut, status_code=201)
def create_review(
    listing_id: int,
    payload: schemas.ReviewCreate,
    db: Session = Depends(get_db),
):
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    review = models.Review(
        listing_id=listing_id,
        user_id=payload.user_id,
        rating=payload.rating,
        comment=payload.comment.strip(),
    )
    db.add(review)
    db.flush()

    # Recalculate listing average rating
    all_reviews = db.query(models.Review).filter(models.Review.listing_id == listing_id).all()
    avg_rating = sum(r.rating for r in all_reviews) / len(all_reviews)
    listing.rating = round(avg_rating, 2)

    db.commit()
    return (
        db.query(models.Review)
        .options(joinedload(models.Review.user))
        .filter(models.Review.id == review.id)
        .first()
    )
