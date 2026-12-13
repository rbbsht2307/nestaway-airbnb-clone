from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from database import get_db
import models
import schemas

router = APIRouter(prefix="/wishlists", tags=["Wishlists"])


# 1. GET /wishlists — Get all saved listings for a user
@router.get("", response_model=List[schemas.ListingOut])
def get_wishlists(user_id: int = 1, db: Session = Depends(get_db)):
    wishlist_rows = db.query(models.Wishlist).filter(models.Wishlist.user_id == user_id).all()
    listing_ids = [row.listing_id for row in wishlist_rows]
    if not listing_ids:
        return []
    return (
        db.query(models.Listing)
        .options(joinedload(models.Listing.images))
        .filter(models.Listing.id.in_(listing_ids))
        .all()
    )


# 2. POST /wishlists/{listing_id} — Toggle heart on/off
@router.post("/{listing_id}")
def toggle_wishlist(listing_id: int, user_id: int = 1, db: Session = Depends(get_db)):
    listing = db.query(models.Listing).filter(models.Listing.id == listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    existing = (
        db.query(models.Wishlist)
        .filter(
            models.Wishlist.user_id == user_id,
            models.Wishlist.listing_id == listing_id,
        )
        .first()
    )
    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False, "listing_id": listing_id}

    db.add(models.Wishlist(user_id=user_id, listing_id=listing_id))
    db.commit()
    return {"saved": True, "listing_id": listing_id}
