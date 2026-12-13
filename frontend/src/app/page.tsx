"use client";

import { useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  Search,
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24">
      {/* Authentic Airbnb Pill Search Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="max-w-4xl mx-auto bg-white border border-gray-300 rounded-3xl md:rounded-full p-2.5 md:pl-6 shadow-md hover:shadow-lg transition grid grid-cols-1 md:grid-cols-[1.4fr_1fr_1fr_0.8fr_auto] items-center gap-2 mb-7"
      >
        <div className="px-2 md:border-r border-gray-200">
          <label className="block text-[11px] font-bold text-gray-800">Where</label>
          <input
            type="text"
            placeholder="Search destinations"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
            className="w-full text-sm text-gray-900 placeholder-gray-400 outline-none bg-transparent"
          />
        </div>

        <div className="px-2 md:border-r border-gray-200">
          <label className="block text-[11px] font-bold text-gray-800">Check in</label>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => {
              setCheckIn(e.target.value);
              setPage(1);
            }}
            className="w-full text-xs text-gray-700 outline-none bg-transparent"
          />
        </div>

        <div className="px-2 md:border-r border-gray-200">
          <label className="block text-[11px] font-bold text-gray-800">Check out</label>
          <input
            type="date"
            value={checkOut}
            min={checkIn || undefined}
            onChange={(e) => {
              setCheckOut(e.target.value);
              setPage(1);
            }}
            className="w-full text-xs text-gray-700 outline-none bg-transparent"
          />
        </div>

        <div className="px-2">
          <label className="block text-[11px] font-bold text-gray-800">Who</label>
          <input
            type="number"
            min={1}
            placeholder="Add guests"
            value={guests}
            onChange={(e) => {
              setGuests(e.target.value);
              setPage(1);
            }}
            className="w-full text-sm text-gray-900 placeholder-gray-400 outline-none bg-transparent"
          />
        </div>

        <button
          type="submit"
          className="bg-[#FF385C] hover:bg-[#e31c5f] text-white px-5 py-3 rounded-full text-sm font-semibold flex items-center justify-center gap-1.5 transition cursor-pointer"
        >
          <Search className="w-4 h-4" />
          <span>Search</span>
        </button>
      </form>

      {/* Category Strip + Filters Button */}
      <div className="flex items-center justify-between gap-4 pb-3 mb-6 border-b border-gray-100">
        <div className="flex items-center gap-7 overflow-x-auto no-scrollbar">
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
                className={`flex flex-col items-center gap-1.5 pb-2 border-b-2 text-xs font-medium whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "border-gray-900 text-gray-900"
                    : "border-transparent text-gray-500 hover:text-gray-900"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowFiltersModal(true)}
          className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl border border-gray-300 hover:border-gray-900 text-xs font-semibold text-gray-800 transition cursor-pointer bg-white"
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-gray-900 text-white text-[11px] flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Results Count + Clear Button */}
      <div className="flex items-center justify-between mb-5">
        <p className="text-sm text-gray-600">
          Showing <span className="font-semibold text-gray-900">{total}</span>{" "}
          {total === 1 ? "stay" : "stays"}
        </p>
        {(location || checkIn || checkOut || guests || category !== "All" || activeFilterCount > 0) && (
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-sm font-semibold text-[#FF385C] hover:underline cursor-pointer"
          >
            Clear all filters
          </button>
        )}
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-700 text-sm mb-6">
          {error} — Make sure your FastAPI backend is running on port 8000.
        </div>
      )}

      {/* Content: Skeletons / Empty / Map / Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse space-y-3">
              <div className="aspect-square rounded-2xl bg-gray-200" />
              <div className="h-4 bg-gray-200 rounded w-3/4" />
              <div className="h-3 bg-gray-200 rounded w-1/2" />
            </div>
          ))}
        </div>
      ) : listings.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 rounded-2xl">
          <p className="text-lg font-semibold text-gray-900">No stays match your filters</p>
          <p className="text-sm text-gray-500 mt-1">
            Try clearing your filters or searching a different destination.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-4 px-5 py-2.5 rounded-full bg-gray-900 text-white text-sm font-medium cursor-pointer"
          >
            Reset all filters
          </button>
        </div>
      ) : showMap ? (
        <MapView listings={listings} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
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
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="flex items-center gap-1 px-4 py-2 rounded-full border border-gray-300 text-sm font-medium disabled:opacity-40 hover:bg-gray-50 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              <span className="text-sm text-gray-600">
                Page <span className="font-semibold text-gray-900">{page}</span> of {totalPages}
              </span>
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="flex items-center gap-1 px-4 py-2 rounded-full border border-gray-300 text-sm font-medium disabled:opacity-40 hover:bg-gray-50 cursor-pointer"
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
        className="fixed bottom-8 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2 px-5 py-3 rounded-full bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold shadow-xl transition cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-5">
              <h2 className="text-lg font-bold text-gray-900">Filters</h2>
              <button
                type="button"
                onClick={() => setShowFiltersModal(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Price Range */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">
                  Price range (per night)
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Minimum ($)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="0"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Maximum ($)</label>
                    <input
                      type="number"
                      min={0}
                      placeholder="500"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                    />
                  </div>
                </div>
              </div>

              {/* Property Type */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Property type</h3>
                <div className="flex flex-wrap gap-2">
                  {PROPERTY_TYPES.map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setPropertyType(type)}
                      className={`px-3.5 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                        propertyType === type
                          ? "bg-gray-900 text-white border-gray-900"
                          : "bg-white text-gray-700 border-gray-300 hover:border-gray-900"
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>

              {/* Amenities */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-3">Amenities</h3>
                <div className="flex flex-wrap gap-2">
                  {AMENITY_OPTIONS.map((item) => {
                    const selected = amenity === item;
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => setAmenity(selected ? "" : item)}
                        className={`px-3.5 py-2 rounded-full text-xs font-medium border transition cursor-pointer ${
                          selected
                            ? "bg-gray-900 text-white border-gray-900"
                            : "bg-white text-gray-700 border-gray-300 hover:border-gray-900"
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
            <div className="flex items-center justify-between pt-5 mt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("");
                  setPropertyType("All");
                  setAmenity("");
                }}
                className="text-sm font-semibold underline text-gray-700 cursor-pointer"
              >
                Clear filters
              </button>
              <button
                type="button"
                onClick={() => {
                  setPage(1);
                  setShowFiltersModal(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold cursor-pointer"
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
