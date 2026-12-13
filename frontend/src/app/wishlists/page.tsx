"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getWishlists, toggleWishlist } from "@/lib/api";
import { Listing } from "@/lib/types";
import ListingCard from "@/components/ListingCard";

export default function WishlistsPage() {
  const [items, setItems] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getWishlists(1)
      .then(setItems)
      .catch((err) => console.error("Failed to load wishlists:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (listingId: number) => {
    try {
      await toggleWishlist(listingId, 1);
      setItems((prev) => prev.filter((item) => item.id !== listingId));
    } catch (err) {
      console.error("Failed to remove wishlist item:", err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Wishlists</h1>
      <p className="text-sm text-gray-500 mb-8">
        Stays you&apos;ve saved for future trips.
      </p>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="aspect-[4/3] rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 rounded-2xl">
          <p className="text-lg font-semibold text-gray-900">No saved stays yet</p>
          <p className="text-sm text-gray-500 mt-1">
            Tap the heart icon on any stay to save it here.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block px-6 py-2.5 rounded-full bg-[#FF385C] text-white text-sm font-semibold hover:bg-[#e31c5f]"
          >
            Browse stays
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((listing) => (
            <ListingCard
              key={listing.id}
              listing={listing}
              isSaved={true}
              onToggleWishlist={handleRemove}
            />
          ))}
        </div>
      )}
    </div>
  );
}
