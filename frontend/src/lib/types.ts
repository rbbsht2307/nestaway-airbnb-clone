export interface User {
  id: number;
  name: string;
  email: string;
  avatar_url?: string | null;
  role: "guest" | "host";
}

export interface ListingImage {
  id: number;
  image_url: string;
  display_order: number;
}

export interface Review {
  id: number;
  rating: number;
  comment: string;
  created_at?: string;
  user: User;
}

export interface Listing {
  id: number;
  host_id: number;
  title: string;
  description: string;
  location: string;
  category: string;
  property_type: string;
  price_per_night: number;
  max_guests: number;
  bedrooms: number;
  bathrooms: number;
  amenities: string;
  rating: number;
  images: ListingImage[];
}

export interface ListingDetail extends Listing {
  host: User;
  reviews: Review[];
}

export interface PaginatedListings {
  items: Listing[];
  total: number;
  page: number;
  limit: number;
  total_pages: number;
}

export interface Booking {
  id: number;
  listing_id: number;
  guest_id: number;
  check_in: string;
  check_out: string;
  guests_count: number;
  total_price: number;
  status: "confirmed" | "cancelled";
  listing?: Listing;
}

export interface BlockedDateRange {
  check_in: string;
  check_out: string;
}

export interface ListingFilters {
  location?: string;
  category?: string;
  property_type?: string;
  amenity?: string;
  min_price?: number;
  max_price?: number;
  guests?: number;
  check_in?: string;
  check_out?: string;
  host_id?: number;
  page?: number;
  limit?: number;
}
