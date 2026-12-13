from datetime import date, datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field


# --- Users ---
class UserOut(BaseModel):
    id: int
    name: str
    email: str
    avatar_url: Optional[str] = None
    role: str

    model_config = ConfigDict(from_attributes=True)


# --- Images & Reviews ---
class ListingImageOut(BaseModel):
    id: int
    image_url: str
    display_order: int

    model_config = ConfigDict(from_attributes=True)


class ReviewOut(BaseModel):
    id: int
    rating: float
    comment: str
    created_at: Optional[datetime] = None
    user: UserOut

    model_config = ConfigDict(from_attributes=True)
class ReviewCreate(BaseModel):
    user_id: int = 1  # Defaults to our seeded guest
    rating: float = Field(..., ge=1, le=5)
    comment: str = Field(..., min_length=3)


# --- Listings ---
class ListingBase(BaseModel):
    title: str = Field(..., min_length=3)
    description: str = Field(..., min_length=10)
    location: str
    category: str
    property_type: str
    price_per_night: float = Field(..., gt=0)
    max_guests: int = Field(..., ge=1)
    bedrooms: int = Field(default=1, ge=1)
    bathrooms: int = Field(default=1, ge=1)
    amenities: str = ""


class ListingCreate(ListingBase):
    host_id: int = 2  # Defaults to our seeded host
    image_urls: List[str] = []


class ListingUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    location: Optional[str] = None
    category: Optional[str] = None
    property_type: Optional[str] = None
    price_per_night: Optional[float] = Field(default=None, gt=0)
    max_guests: Optional[int] = Field(default=None, ge=1)
    bedrooms: Optional[int] = None
    bathrooms: Optional[int] = None
    amenities: Optional[str] = None
    image_urls: Optional[List[str]] = None


class ListingOut(ListingBase):
    id: int
    host_id: int
    rating: float
    images: List[ListingImageOut] = []

    model_config = ConfigDict(from_attributes=True)


class ListingDetailOut(ListingOut):
    host: UserOut
    reviews: List[ReviewOut] = []


class PaginatedListings(BaseModel):
    items: List[ListingOut]
    total: int
    page: int
    limit: int
    total_pages: int


# --- Bookings ---
class BookingCreate(BaseModel):
    listing_id: int
    guest_id: int = 1  # Defaults to our seeded guest
    check_in: date
    check_out: date
    guests_count: int = Field(..., ge=1)


class BookingOut(BaseModel):
    id: int
    listing_id: int
    guest_id: int
    check_in: date
    check_out: date
    guests_count: int
    total_price: float
    status: str
    listing: Optional[ListingOut] = None

    model_config = ConfigDict(from_attributes=True)


class BlockedDateRange(BaseModel):
    check_in: date
    check_out: date

    model_config = ConfigDict(from_attributes=True)
