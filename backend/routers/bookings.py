from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import and_
from database import get_db
import models
import schemas

router = APIRouter(prefix="/bookings", tags=["Bookings"])


# 1. GET /bookings/availability/{listing_id} — Blocked dates for the calendar
@router.get("/availability/{listing_id}", response_model=List[schemas.BlockedDateRange])
def get_availability(listing_id: int, db: Session = Depends(get_db)):
    bookings = (
        db.query(models.Booking)
        .filter(
            models.Booking.listing_id == listing_id,
            models.Booking.status == "confirmed",
        )
        .all()
    )
    return bookings


# 2. POST /bookings — Create a booking with strict overlap & guest validation
@router.post("", response_model=schemas.BookingOut, status_code=201)
def create_booking(payload: schemas.BookingCreate, db: Session = Depends(get_db)):
    if payload.check_out <= payload.check_in:
        raise HTTPException(status_code=400, detail="Check-out date must be after check-in date")

    listing = db.query(models.Listing).filter(models.Listing.id == payload.listing_id).first()
    if not listing:
        raise HTTPException(status_code=404, detail="Listing not found")

    if payload.guests_count > listing.max_guests:
        raise HTTPException(
            status_code=400,
            detail=f"This listing allows a maximum of {listing.max_guests} guests",
        )

    # Double-booking check: requested_start < existing_end AND requested_end > existing_start
    conflict = (
        db.query(models.Booking)
        .filter(
            and_(
                models.Booking.listing_id == payload.listing_id,
                models.Booking.status == "confirmed",
                models.Booking.check_in < payload.check_out,
                models.Booking.check_out > payload.check_in,
            )
        )
        .first()
    )
    if conflict:
        raise HTTPException(
            status_code=409,
            detail="Selected dates overlap with an existing booking",
        )

    nights = (payload.check_out - payload.check_in).days
    subtotal = nights * listing.price_per_night
    service_fee = round(subtotal * 0.12, 2)  # 12% Airbnb-style service fee
    total_price = round(subtotal + service_fee, 2)

    booking = models.Booking(
        listing_id=payload.listing_id,
        guest_id=payload.guest_id,
        check_in=payload.check_in,
        check_out=payload.check_out,
        guests_count=payload.guests_count,
        total_price=total_price,
        status="confirmed",
    )
    db.add(booking)
    db.commit()
    db.refresh(booking)
    return booking


# 3. GET /bookings/trips — Guest's "My Trips" page
@router.get("/trips", response_model=List[schemas.BookingOut])
def get_guest_trips(guest_id: int = 1, db: Session = Depends(get_db)):
    return (
        db.query(models.Booking)
        .options(joinedload(models.Booking.listing).joinedload(models.Listing.images))
        .filter(models.Booking.guest_id == guest_id)
        .order_by(models.Booking.created_at.desc())
        .all()
    )


# 4. GET /bookings/host/{host_id} — Incoming bookings for Host Dashboard
@router.get("/host/{host_id}", response_model=List[schemas.BookingOut])
def get_host_bookings(host_id: int = 2, db: Session = Depends(get_db)):
    return (
        db.query(models.Booking)
        .join(models.Listing)
        .options(joinedload(models.Booking.listing).joinedload(models.Listing.images))
        .filter(models.Listing.host_id == host_id)
        .order_by(models.Booking.created_at.desc())
        .all()
    )


# 5. PATCH /bookings/{booking_id}/cancel — Cancel a booking
@router.patch("/{booking_id}/cancel", response_model=schemas.BookingOut)
def cancel_booking(booking_id: int, db: Session = Depends(get_db)):
    booking = db.query(models.Booking).filter(models.Booking.id == booking_id).first()
    if not booking:
        raise HTTPException(status_code=404, detail="Booking not found")

    booking.status = "cancelled"
    db.commit()
    db.refresh(booking)
    return booking
