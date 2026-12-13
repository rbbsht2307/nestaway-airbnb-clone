"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  Search,
  SearchX,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Waves,
  Trees,
  Building2,
  Crown,
  Flame,
  LayoutGrid,
  SlidersHorizontal,
  Map,
  List,
  X,
} from "lucide-react";
import { getListings, getWishlists, toggleWishlist } from "@/lib/api";
import { Listing } from "@/lib/types";
import ListingCard from "@/components/ListingCard";
import { useToast } from "@/components/ToastProvider";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

const CATEGORIES = [
  { label: "All", icon: LayoutGrid },
  { label: "Beachfront", icon: Waves },
  { label: "Cabins", icon: Trees },
  { label: "Amazing pools", icon: Sparkles },
  { label: "City", icon: Building2 },
  { label: "Luxe", icon: Crown },
  { label: "Trending", icon: Flame },
];

const PROPERTY_TYPES = ["All", "Entire villa", "Entire cabin", "Entire home", "Entire apartment", "Entire loft", "Treehouse"];
const AMENITY_OPTIONS = ["Wifi", "Pool", "Kitchen", "Air conditioning", "Fireplace", "Free parking", "Beach access", "Workspace"];

export default function HomePage() {
  const { showToast } = useToast();

  const [listings, setListings] = useState<Listing[]>([]);
  const [savedIds, setSavedIds] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showMap, setShowMap] = useState(false);
  const [showFiltersModal, setShowFiltersModal] = useState(false);

  // Search bar state
  const [location, setLocation] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("");

  // Category & Filters modal state
  const [category, setCategory] = useState("All");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [propertyType, setPropertyType] = useState("All");
  const [amenity, setAmenity] = useState("");

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const activeFilterCount =
    (minPrice ? 1 : 0) +
    (maxPrice ? 1 : 0) +
    (propertyType !== "All" ? 1 : 0) +
    (amenity ? 1 : 0);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getListings({
        location: location.trim() || undefined,
        category: category === "All" ? undefined : category,
        property_type: propertyType === "All" ? undefined : propertyType,
        amenity: amenity || undefined,
        min_price: minPrice ? Number(minPrice) : undefined,
        max_price: maxPrice ? Number(maxPrice) : undefined,
        guests: guests ? Number(guests) : undefined,
        check_in: checkIn || undefined,
        check_out: checkOut || undefined,
        page,
        limit: showMap ? 50 : 8,
      });
      setListings(data.items);
      setTotalPages(data.total_pages);
      setTotal(data.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load listings");
    } finally {
      setLoading(false);
    }
  }, [location, category, propertyType, amenity, minPrice, maxPrice, guests, checkIn, checkOut, page, showMap]);

  useEffect(() => {
    fetchListings();
  }, [fetchListings]);

  useEffect(() => {
    getWishlists()
      .then((items) => setSavedIds(new Set(items.map((item) => item.id))))
      .catch(() => {});
  }, []);

  const handleToggleWishlist = async (listingId: number) => {
    try {
      const res = await toggleWishlist(listingId);
      setSavedIds((prev) => {
        const next = new Set(prev);
        if (res.saved) next.add(listingId);
        else next.delete(listingId);
        return next;
      });
      showToast(res.saved ? "Saved to Wishlists" : "Removed from Wishlists", "success");
    } catch {
      showToast("Could not update wishlist", "error");
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (checkIn && checkOut && checkOut <= checkIn) {
      showToast("Check-out must be after check-in", "error");
      return;
    }
    setPage(1);
    fetchListings();
  };

  const resetAllFilters = () => {
    setLocation("");
    setCheckIn("");
    setCheckOut("");
    setGuests("");
    setCategory("All");
    setMinPrice("");
    setMaxPrice("");
    setPropertyType("All");
    setAmenity("");
    setPage(1);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-28 pt-5 sm:px-6 sm:pt-7 lg:px-8">
      {/* Authentic Airbnb Pill Search Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="mx-auto mb-8 grid max-w-4xl grid-cols-2 items-stretch gap-1 rounded-3xl border border-line bg-surface p-2 shadow-lift transition-shadow duration-300 hover:shadow-pop md:grid-cols-[1.2fr_1fr_1fr_0.9fr_auto] lg:grid-cols-[1.4fr_1fr_1fr_0.8fr_auto] md:items-center md:rounded-full"
      >
        <div className="search-segment col-span-2 md:col-span-1">
          <label className="block cursor-text text-[11px] font-bold tracking-wide text-ink">Where</label>
          <input
            type="text"
            placeholder="Search destinations"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <div className="search-segment">
          <label className="block cursor-text text-[11px] font-bold tracking-wide text-ink">Check in</label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => {
              setCheckIn(e.target.value);
              setPage(1);
            }}
            className="w-full min-w-0 bg-transparent text-xs text-body outline-none"
          />
        </div>

        <div className="search-segment">
          <label className="block cursor-text text-[11px] font-bold tracking-wide text-ink">Check out</label>
          <input
            type="date"
            value={checkOut}
            min={checkIn || undefined}
            onChange={(e) => {
              setCheckOut(e.target.value);
              setPage(1);
            }}
            className="w-full min-w-0 bg-transparent text-xs text-body outline-none"
          />
        </div>

        <div className="search-segment col-span-2 md:col-span-1 md:after:hidden">
          <label className="block cursor-text text-[11px] font-bold tracking-wide text-ink">Who</label>
          <input
            type="number"
            min={1}
            placeholder="Add guests"
            value={guests}
            onChange={(e) => {
              setGuests(e.target.value);
              setPage(1);
            }}
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <button
          type="submit"
          className="btn-brand col-span-2 rounded-full! px-6 py-3.5 text-sm md:col-span-1"
        >
          <Search className="w-4 h-4" />
          <span>Search</span>
        </button>
      </form>

      {/* Category Strip + Filters Button */}
      <div className="mb-6 flex items-center justify-between gap-2 border-b border-line sm:gap-4">
        <div className="fade-edges no-scrollbar -ml-6 flex min-w-0 items-center gap-6 overflow-x-auto px-6 sm:gap-8">
          {CATEGORIES.map(({ label, icon: Icon }) => {
            const active = category === label;
            return (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setCategory(label);
                  setPage(1);
                }}
                className={`group relative flex shrink-0 cursor-pointer flex-col items-center gap-1.5 whitespace-nowrap pb-3 pt-1 text-xs font-medium transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:transition-transform after:duration-300 ${
                  active
                    ? "text-ink after:bg-ink"
                    : "text-muted after:scale-x-0 after:bg-line-strong hover:text-ink hover:after:scale-x-100"
                }`}
              >
                <Icon className="h-5 w-5 transition-transform duration-200 group-hover:-translate-y-0.5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowFiltersModal(true)}
          aria-label="Filters"
          className="btn-outline mb-2 shrink-0 gap-2 rounded-xl! px-3 py-2.5 text-xs sm:px-4"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filters</span>
          {activeFilterCount > 0 && (
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[11px] text-canvas">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Results Count + Clear Button */}
      <div className="mb-5 flex items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Showing <span className="font-semibold text-ink">{total}</span>{" "}
          {total === 1 ? "stay" : "stays"}
        </p>
        {(location || checkIn || checkOut || guests || category !== "All" || activeFilterCount > 0) && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="cursor-pointer rounded-full px-3 py-1.5 text-sm font-semibold text-brand transition hover:bg-brand/10"
          >
            Clear all filters
          </button>
        )}
      </div>

      {error && (
        <div className="alert-error mb-6 p-4">
          {error} — Make sure your FastAPI backend is running on port 8000.
        </div>
      )}

      {/* Content: Skeletons / Empty / Map / Grid */}
      {loading ? (
        <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="space-y-3">
              <div className="skeleton aspect-[20/19] rounded-2xl!" />
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <SearchX className="h-7 w-7" />
          </div>
          <p className="text-lg font-semibold tracking-tight text-ink">No stays match your filters</p>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Try clearing your filters or searching a different destination.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="btn-dark mt-6 rounded-full! px-6 py-2.5 text-sm"
          >
            Reset all filters
          </button>
        </div>
      ) : showMap ? (
        <MapView listings={listings} />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                isSaved={savedIds.has(listing.id)}
                onToggleWishlist={handleToggleWishlist}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-12 flex items-center justify-center gap-3 sm:gap-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="btn-outline px-4 py-2 text-sm"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <span className="text-sm text-muted">
                Page <span className="font-semibold text-ink">{page}</span> of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="btn-outline px-4 py-2 text-sm"
              >
                Next <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </>
      )}

      {/* Floating Airbnb Show Map / Show List Pill */}
      <button
        type="button"
        onClick={() => setShowMap((s) => !s)}
        className="fixed bottom-6 left-1/2 z-30 flex -translate-x-1/2 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-ink/90 px-5 py-3 text-sm font-semibold text-canvas shadow-pop backdrop-blur-md transition duration-200 hover:scale-105 sm:bottom-8"
      >
        {showMap ? (
          <>
            <List className="w-4 h-4" /> Show list
          </>
        ) : (
          <>
            <Map className="w-4 h-4" /> Show map
          </>
        )}
      </button>

      {/* Filters Modal */}
      {showFiltersModal && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-lg">
            <div className="mb-5 flex items-center justify-between border-b border-line pb-4">
              <h2 className="text-lg font-bold tracking-tight text-ink">Filters</h2>
              <button
                type="button"
                onClick={() => setShowFiltersModal(false)}
                className="icon-btn p-1.5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Price Range */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-ink">
                  Price range (per night)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs text-muted">Minimum ($)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs text-muted">Maximum ($)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="500"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="field"
                    />
                  </div>
                </div>
              </div>

              {/* Property Type */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-ink">Property type</h3>
                <div className="flex flex-wrap gap-2">
                  {PROPERTY_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setPropertyType(type)}
                      className={`chip ${
                        propertyType === type
                          ? "chip-on"
                          : "chip-off"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amenities */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-ink">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {AMENITY_OPTIONS.map((item) => {
                    const selected = amenity === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setAmenity(selected ? "" : item)}
                        className={`chip ${
                          selected
                            ? "chip-on"
                            : "chip-off"
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="mt-6 flex items-center justify-between border-t border-line pt-5">
              <button
                type="button"
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("");
                  setPropertyType("All");
                  setAmenity("");
                }}
                className="cursor-pointer text-sm font-semibold text-body underline underline-offset-4"
              >
                Clear filters
              </button>
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  setShowFiltersModal(false);
                }}
                className="btn-dark px-6 py-2.5 text-sm"
              >
                Show stays
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
