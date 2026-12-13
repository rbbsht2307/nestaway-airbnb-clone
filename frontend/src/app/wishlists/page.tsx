"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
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
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink">Wishlists</h1>
      <p className="mb-8 text-sm text-muted">
        Stays you&apos;ve saved for future trips.
      </p>

      {loading ? (
        <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-3">
              <div className="skeleton aspect-[20/19] rounded-2xl!" />
              <div className="skeleton h-4 w-3/4" />
              <div className="skeleton h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Heart className="h-7 w-7" />
          </div>
          <p className="text-lg font-semibold tracking-tight text-ink">No saved stays yet</p>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Tap the heart icon on any stay to save it here.
          </p>
          <Link
            href="/"
            className="btn-brand mt-6 rounded-full! px-6 py-2.5 text-sm"
          >
            Browse stays
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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
