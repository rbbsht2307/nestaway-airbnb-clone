"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { Listing } from "@/lib/types";
import { useCurrency } from "./CurrencyProvider";

interface ListingCardProps {
  listing: Listing;
  isSaved: boolean;
  onToggleWishlist: (listingId: number) => void;
}

export default function ListingCard({
  listing,
  isSaved,
  onToggleWishlist,
}: ListingCardProps) {
  const { formatPrice } = useCurrency();

  const images =
    listing.images && listing.images.length > 0
      ? listing.images.map((img) => img.image_url)
      : [
          "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80",
        ];

  const [imgIndex, setImgIndex] = useState(0);
  const isGuestFavorite = listing.rating >= 4.92;

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  };

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImgIndex((i) => (i === images.length - 1 ? 0 : i + 1));
  };

  return (
    <div className="group relative -m-2 flex min-w-0 flex-col rounded-3xl p-2 transition duration-300 ease-out hover:-translate-y-1 hover:bg-surface hover:shadow-lift">
      {isGuestFavorite && (
        <span className="pointer-events-none absolute left-5 top-5 z-10 rounded-full border border-white/50 bg-white/75 px-3 py-1 text-xs font-semibold text-gray-900 shadow-sm backdrop-blur-md dark:border-white/15 dark:bg-black/55 dark:text-white">
          Guest favorite
        </span>
      )}

      <button
        type="button"
        aria-label="Toggle wishlist"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onToggleWishlist(listing.id);
        }}
        className="absolute right-5 top-5 z-10 cursor-pointer rounded-full bg-black/25 p-2 backdrop-blur-md transition duration-200 hover:scale-110 hover:bg-black/45 active:scale-90"
      >
        <Heart
          className={`w-5 h-5 transition-all duration-200 ${
            isSaved
              ? "fill-[#FF385C] text-[#FF385C] scale-110"
              : "text-white fill-black/30"
          }`}
        />
      </button>

      <Link href={`/listings/${listing.id}`} className="block">
        <div className="relative aspect-[20/19] w-full overflow-hidden rounded-2xl bg-subtle">
          <img
            src={images[imgIndex]}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-black/45 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100" />

          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={prevImage}
                className="absolute left-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-gray-800 opacity-0 shadow-md backdrop-blur transition duration-200 hover:scale-110 hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-90"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={nextImage}
                className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-gray-800 opacity-0 shadow-md backdrop-blur transition duration-200 hover:scale-110 hover:bg-white focus-visible:opacity-100 group-hover:opacity-100 pointer-coarse:opacity-90"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                {images.slice(0, 5).map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Photo ${idx + 1}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setImgIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      idx === imgIndex
                        ? "w-4 bg-white shadow-xs"
                        : "w-1.5 bg-white/60 hover:bg-white/90"
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="mt-3 space-y-0.5 px-1 pb-1">
          <div className="flex items-center justify-between gap-2">
            <h3 className="truncate text-[15px] font-semibold tracking-tight text-ink">
              {listing.location}
            </h3>
            <span className="flex shrink-0 items-center gap-1 text-sm font-medium tabular-nums text-ink">
              <Star className="h-3.5 w-3.5 fill-ink text-ink" />
              {listing.rating.toFixed(2)}
            </span>
          </div>

          <p className="truncate text-sm text-muted">{listing.title}</p>
          <p className="truncate text-sm text-muted">
            {listing.property_type} · {listing.max_guests} guests
          </p>

          <p className="pt-1.5 text-[15px] text-ink">
            <span className="font-bold tracking-tight">
              {formatPrice(listing.price_per_night)}
            </span>{" "}
            <span className="font-normal text-muted">night</span>
          </p>
        </div>
      </Link>
    </div>
  );
}
