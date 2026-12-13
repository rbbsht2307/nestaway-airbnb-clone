import {
  BlockedDateRange,
  Booking,
  Listing,
  ListingDetail,
  ListingFilters,
  PaginatedListings,
  Review
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Request failed" }));
    throw new Error(err.detail || `Error ${res.status}`);
  }
  return res.json();
}

// --- Listings ---
export function getListings(filters: ListingFilters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== "" && value !== null) {
      params.set(key, String(value));
    }
  });
  const query = params.toString();
  return request<PaginatedListings>(`/listings${query ? `?${query}` : ""}`);
}

export function getListingDetail(id: number | string) {
  return request<ListingDetail>(`/listings/${id}`);
}

export function createListing(payload: Record<string, unknown>) {
  return request<Listing>("/listings", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function updateListing(id: number, payload: Record<string, unknown>) {
  return request<Listing>(`/listings/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export function deleteListing(id: number) {
  return request<{ message: string }>(`/listings/${id}`, {
    method: "DELETE",
  });
}

// --- Bookings ---
export function getAvailability(listingId: number | string) {
  return request<BlockedDateRange[]>(`/bookings/availability/${listingId}`);
}

export function createBooking(payload: {
  listing_id: number;
  guest_id?: number;
  check_in: string;
  check_out: string;
  guests_count: number;
}) {
  return request<Booking>("/bookings", {
    method: "POST",
    body: JSON.stringify({ guest_id: 1, ...payload }),
  });
}

export function getGuestTrips(guestId = 1) {
  return request<Booking[]>(`/bookings/trips?guest_id=${guestId}`);
}

export function getHostBookings(hostId = 2) {
  return request<Booking[]>(`/bookings/host/${hostId}`);
}

export function cancelBooking(bookingId: number) {
  return request<Booking>(`/bookings/${bookingId}/cancel`, {
    method: "PATCH",
  });
}

// --- Wishlists ---
export function getWishlists(userId = 1) {
  return request<Listing[]>(`/wishlists?user_id=${userId}`);
}

export function toggleWishlist(listingId: number, userId = 1) {
  return request<{ saved: boolean; listing_id: number }>(
    `/wishlists/${listingId}?user_id=${userId}`,
    { method: "POST" }
  );
}
// --- Reviews ---
export function createReview(
  listingId: number,
  payload: { rating: number; comment: string; user_id?: number }
) {
  return request<Review>(`/listings/${listingId}/reviews`, {
    method: "POST",
    body: JSON.stringify({ user_id: 1, ...payload }),
  });
}
