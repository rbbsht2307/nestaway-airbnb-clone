from sqlalchemy import Column, Integer, String, Float, Text, Date, DateTime, ForeignKey, UniqueConstraint
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from database import Base

class User(Base):
    __tablename__="users"

    id=Column(Integer,primary_key=True,index=True)
    name=Column(String,nullable=False)
    email=Column(String, unique=True, nullable=False)
    avatar_url=Column(String,nullable=True)
    role=Column(String,default="guest")

    listings=relationship("Listing",back_populates="host")
    bookings=relationship("Booking",back_populates="guest")
class Listing(Base):
    __tablename__="listings"

    id=Column(Integer,primary_key=True,index=True)
    host_id=Column(Integer,ForeignKey("users.id"),nullable=False)
    title=Column(String,nullable=False)
    description=Column(Text,nullable=False)
    location=Column(String,nullable=False)
    category=Column(String,nullable=False)
    property_type=Column(String,nullable=False)
    price_per_night=Column(Float,nullable=False)
    max_guests=Column(Integer,nullable=False)
    bedrooms=Column(Integer,default=1)
    bathrooms=Column(Integer,default=1)
    amenities=Column(Text,default="")
    rating=Column(Float,default=4.8)
    created_at=Column(DateTime(timezone=True),server_default=func.now())

    host=relationship("User",back_populates="listings")
    images=relationship("ListingImage",back_populates="listing",cascade="all, delete-orphan")
    bookings=relationship("Booking",back_populates="listing",cascade="all, delete-orphan")
    reviews=relationship("Review",back_populates="listing",cascade="all, delete-orphan")
class ListingImage(Base):
    __tablename__="listing_images"

    id=Column(Integer,primary_key=True,index=True)
    listing_id=Column(Integer,ForeignKey("listings.id"),nullable=False)
    image_url=Column(String,nullable=False)
    display_order=Column(Integer,default=0)

    listing=relationship("Listing",back_populates="images")
class Booking(Base):
    __tablename__="bookings"

    id=Column(Integer,primary_key=True,index=True)
    listing_id=Column(Integer,ForeignKey("listings.id"),nullable=False)
    guest_id=Column(Integer,ForeignKey("users.id"),nullable=False)
    check_in=Column(Date,nullable=False)
    check_out=Column(Date,nullable=False)
    guests_count=Column(Integer,nullable=False)
    total_price=Column(Float,nullable=False)
    status=Column(String,default="confirmed")
    created_at=Column(DateTime(timezone=True),server_default=func.now())

    listing=relationship("Listing",back_populates="bookings")
    guest=relationship("User",back_populates="bookings")
class Review(Base):
    __tablename__="reviews"
    id=Column(Integer,primary_key=True,index=True)
    listing_id=Column(Integer,ForeignKey("listings.id"),nullable=False)
    user_id=Column(Integer,ForeignKey("users.id"),nullable=False)
    rating=Column(Float,nullable=False)
    comment=Column(Text,nullable=False)
    created_at=Column(DateTime(timezone=True),server_default=func.now())

    listing=relationship("Listing",back_populates="reviews")
    user=relationship("User")
class Wishlist(Base):
    __tablename__="wishlists"

    id=Column(Integer,primary_key=True,index=True)
    user_id=Column(Integer,ForeignKey("users.id"),nullable=False)
    listing_id=Column(Integer,ForeignKey("listings.id"),nullable=False)

    __table_args__=(UniqueConstraint("user_id","listing_id",name="unique_user_listing"),)

