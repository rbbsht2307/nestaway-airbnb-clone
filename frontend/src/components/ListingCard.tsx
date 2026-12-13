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
    <div className="group relative flex flex-col rounded-2xl p-2 -m-2 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:bg-white hover:shadow-xl hover:shadow-black/8">
      {isGuestFavorite && (
        <span className="absolute top-5 left-5 z-10 px-3 py-1 rounded-full bg-white/95 text-gray-900 text-xs font-semibold shadow-sm pointer-events-none transition-transform duration-300 group-hover:scale-105">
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
        className="absolute top-5 right-5 z-10 p-2 rounded-full bg-black/20 hover:bg-black/40 backdrop-blur-xs transition-all duration-200 hover:scale-110 active:scale-90 cursor-pointer"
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
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-gray-100">
          <img
            src={images[imgIndex]}
            alt={listing.title}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {images.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous photo"
                onClick={prevImage}
                className="opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-md flex items-center justify-center text-gray-800 transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next photo"
                onClick={nextImage}
                className="opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/95 hover:bg-white shadow-md flex items-center justify-center text-gray-800 transition-all duration-200 hover:scale-110 active:scale-95 cursor-pointer"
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

        <div className="mt-3 px-0.5 space-y-0.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-[15px] text-gray-900 truncate group-hover:text-[#FF385C] transition-colors duration-200">
              {listing.location}
            </h3>
            <span className="flex items-center gap-1 text-sm font-medium text-gray-900 shrink-0">
              <Star className="w-3.5 h-3.5 fill-gray-900 text-gray-900" />
              {listing.rating.toFixed(2)}
            </span>
          </div>

          <p className="text-sm text-gray-500 truncate">{listing.title}</p>
          <p className="text-sm text-gray-500">
            {listing.property_type} · {listing.max_guests} guests
          </p>

          <p className="pt-1 text-[15px] text-gray-900">
            <span className="font-semibold">
              {formatPrice(listing.price_per_night)}
            </span>{" "}
            <span className="text-gray-600 font-normal">night</span>
          </p>
        </div>
      </Link>
    </div>
  );
}
