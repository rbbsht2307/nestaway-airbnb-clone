"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Star,
  MapPin,
  Users,
  BedDouble,
  Bath,
  Heart,
  Check,
  ShieldCheck,
  Award,
  MessageSquare,
  X,
} from "lucide-react";
import {
  createReview,
  getAvailability,
  getListingDetail,
  getWishlists,
  toggleWishlist,
} from "@/lib/api";
import { BlockedDateRange, ListingDetail } from "@/lib/types";
import BookingCard from "@/components/BookingCard";
import { useToast } from "@/components/ToastProvider";

export default function ListingDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const { showToast } = useToast();

  const [listing, setListing] = useState<ListingDetail | null>(null);
  const [blockedRanges, setBlockedRanges] = useState<BlockedDateRange[]>([]);
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Contact Host (Coming Soon) modal
  const [showContactModal, setShowContactModal] = useState(false);

  // Leave a Review form state
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [detail, avail, wishlists] = await Promise.all([
          getListingDetail(id),
          getAvailability(id),
          getWishlists().catch(() => []),
        ]);
        setListing(detail);
        setBlockedRanges(avail);
        setIsSaved(wishlists.some((w) => w.id === detail.id));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load listing");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  const handleWishlist = async () => {
    if (!listing) return;
    const res = await toggleWishlist(listing.id);
    setIsSaved(res.saved);
    showToast(res.saved ? "Saved to Wishlists" : "Removed from Wishlists", "success");
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!listing || reviewComment.trim().length < 3) return;
    setSubmittingReview(true);
    try {
      const newReview = await createReview(listing.id, {
        rating: reviewRating,
        comment: reviewComment.trim(),
      });
      const updatedReviews = [newReview, ...listing.reviews];
      const newAvg =
        updatedReviews.reduce((sum, r) => sum + r.rating, 0) /
        updatedReviews.length;

      setListing({
        ...listing,
        rating: Math.round(newAvg * 100) / 100,
        reviews: updatedReviews,
      });
      setReviewComment("");
      setReviewRating(5);
      showToast("Thanks for your review!", "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Could not submit review",
        "error"
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10 animate-pulse space-y-6">
        <div className="h-8 bg-gray-200 rounded w-1/2" />
        <div className="h-96 bg-gray-200 rounded-3xl" />
      </div>
    );
  }

  if (error || !listing) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <p className="text-lg font-semibold text-gray-900">
          {error || "Listing not found"}
        </p>
        <Link
          href="/"
          className="mt-4 inline-block text-[#FF385C] font-medium hover:underline"
        >
          ← Back to Explore
        </Link>
      </div>
    );
  }

  const images =
    listing.images.length > 0
      ? listing.images
      : [
          {
            id: 0,
            image_url:
              "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80",
            display_order: 0,
          },
        ];

  const amenitiesList = listing.amenities
    .split(",")
    .map((a) => a.trim())
    .filter(Boolean);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-20">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 mb-4"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Explore
      </Link>

      {/* Title & Save */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
            {listing.title}
          </h1>
          <div className="flex flex-wrap items-center gap-3 text-sm text-gray-600 mt-1.5">
            <span className="flex items-center gap-1 font-semibold text-gray-900">
              <Star className="w-4 h-4 fill-gray-900" /> {listing.rating.toFixed(2)}
            </span>
            <span>·</span>
            <span className="underline">{listing.reviews.length} reviews</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" /> {listing.location}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-xs font-medium text-gray-700">
              {listing.category}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-gray-300 hover:bg-gray-50 text-sm font-semibold self-start transition cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              isSaved ? "fill-[#FF385C] text-[#FF385C]" : "text-gray-700"
            }`}
          />
          {isSaved ? "Saved" : "Save"}
        </button>
      </div>

      {/* Airbnb 5-Photo Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 md:grid-rows-2 gap-2.5 rounded-3xl overflow-hidden mb-10 md:h-[440px]">
        <div className="md:col-span-2 md:row-span-2 h-64 md:h-full">
          <img
            src={images[0].image_url}
            alt={listing.title}
            className="w-full h-full object-cover hover:brightness-95 transition"
          />
        </div>
        {images.slice(1, 5).map((img) => (
          <div key={img.id} className="hidden md:block h-full">
            <img
              src={img.image_url}
              alt={listing.title}
              className="w-full h-full object-cover hover:brightness-95 transition"
            />
          </div>
        ))}
      </div>

      {/* Main Content + Sticky Booking Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          {/* Host Card with Superhost & Identity Verified Badges */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-7 border-b border-gray-200">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">
                {listing.property_type} hosted by {listing.host.name}
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mt-1.5">
                <span className="flex items-center gap-1">
                  <Users className="w-4 h-4" /> {listing.max_guests} guests
                </span>
                <span className="flex items-center gap-1">
                  <BedDouble className="w-4 h-4" /> {listing.bedrooms} bedrooms
                </span>
                <span className="flex items-center gap-1">
                  <Bath className="w-4 h-4" /> {listing.bathrooms} baths
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-[#FF385C] text-xs font-semibold">
                  <Award className="w-3.5 h-3.5" /> Superhost
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Identity verified
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {listing.host.avatar_url && (
                <img
                  src={listing.host.avatar_url}
                  alt={listing.host.name}
                  className="w-14 h-14 rounded-full object-cover border border-gray-200"
                />
              )}
              <button
                type="button"
                onClick={() => setShowContactModal(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-gray-900 text-gray-900 hover:bg-gray-900 hover:text-white text-xs font-semibold transition cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Contact Host
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="pb-7 border-b border-gray-200">
            <h3 className="text-lg font-semibold mb-2.5">About this place</h3>
            <p className="text-gray-700 leading-relaxed">{listing.description}</p>
          </div>

          {/* Amenities */}
          {amenitiesList.length > 0 && (
            <div className="pb-7 border-b border-gray-200">
              <h3 className="text-lg font-semibold mb-4">What this place offers</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {amenitiesList.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2.5 p-3 rounded-xl bg-gray-50 border border-gray-100 text-sm text-gray-800"
                  >
                    <Check className="w-4 h-4 text-[#FF385C] shrink-0" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews + Leave a Review Form */}
          <div className="space-y-6">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Star className="w-5 h-5 fill-gray-900" />
              {listing.rating.toFixed(2)} · {listing.reviews.length} reviews
            </h3>

            {/* Write a Review Card */}
            <form
              onSubmit={handleReviewSubmit}
              className="p-5 rounded-2xl bg-gray-50 border border-gray-200 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-gray-900">
                  Leave a review
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="p-0.5 cursor-pointer"
                    >
                      <Star
                        className={`w-5 h-5 transition ${
                          star <= reviewRating
                            ? "fill-[#FF385C] text-[#FF385C]"
                            : "text-gray-300"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                required
                minLength={3}
                rows={2}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your experience with future guests..."
                className="w-full bg-white border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submittingReview || reviewComment.trim().length < 3}
                  className="px-5 py-2 rounded-full bg-gray-900 hover:bg-gray-800 disabled:opacity-40 text-white text-xs font-semibold transition cursor-pointer"
                >
                  {submittingReview ? "Posting..." : "Post review"}
                </button>
              </div>
            </form>

            {/* Reviews Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {listing.reviews.map((review) => (
                <div
                  key={review.id}
                  className="p-4 rounded-2xl border border-gray-200 bg-white space-y-2.5"
                >
                  <div className="flex items-center gap-3">
                    {review.user.avatar_url && (
                      <img
                        src={review.user.avatar_url}
                        alt={review.user.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    )}
                    <div>
                      <p className="font-semibold text-sm text-gray-900">
                        {review.user.name}
                      </p>
                      <p className="text-xs text-gray-500">
                        ★ {review.rating.toFixed(1)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {review.comment}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Booking Card */}
        <div>
          <BookingCard listing={listing} blockedRanges={blockedRanges} />
        </div>
      </div>

      {/* Contact Host Placeholder Modal */}
      {showContactModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                Message {listing.host.name}
              </h3>
              <button
                type="button"
                onClick={() => setShowContactModal(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 text-sm text-gray-600 space-y-2">
              <p className="font-semibold text-gray-900">
                Real-time Messaging — Coming Soon
              </p>
              <p>
                Direct guest-to-host chat is mocked for this release. Superhost{" "}
                <span className="font-medium text-gray-900">{listing.host.name}</span>{" "}
                typically responds within an hour.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowContactModal(false)}
              className="w-full py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
