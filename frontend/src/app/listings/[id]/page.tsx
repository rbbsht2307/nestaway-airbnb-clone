"use client";

import { Suspense, useEffect, useState } from "react";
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

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <div className="skeleton h-8 w-2/3 sm:w-1/2" />
      <div className="skeleton h-4 w-1/3" />
      <div className="grid gap-2 md:h-[460px] md:grid-cols-4 md:grid-rows-2">
        <div className="skeleton h-64 rounded-3xl! md:col-span-2 md:row-span-2 md:h-full" />
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton hidden rounded-2xl! md:block" />
        ))}
      </div>
    </div>
  );
}

// useParams() is request-time data, so it needs a Suspense boundary (cacheComponents).
export default function ListingDetailPage() {
  return (
    <Suspense fallback={<DetailSkeleton />}>
      <ListingDetailView />
    </Suspense>
  );
}

function ListingDetailView() {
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
    return <DetailSkeleton />;
  }

  if (error || !listing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-lg font-semibold text-ink">
          {error || "Listing not found"}
        </p>
        <Link
          href="/"
          className="mt-4 inline-block font-medium text-brand hover:underline"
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
    <div className="mx-auto max-w-6xl px-4 py-6 pb-20 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="group mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" /> Back to Explore
      </Link>

      {/* Title & Save */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-balance text-ink sm:text-[2rem] sm:leading-tight">
            {listing.title}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-muted">
            <span className="flex items-center gap-1 font-semibold text-ink">
              <Star className="h-4 w-4 fill-ink" /> {listing.rating.toFixed(2)}
            </span>
            <span>·</span>
            <span className="underline underline-offset-4">{listing.reviews.length} reviews</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              <MapPin className="w-4 h-4" /> {listing.location}
            </span>
            <span className="rounded-full border border-line bg-subtle px-2.5 py-0.5 text-xs font-medium text-body">
              {listing.category}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          className="btn-outline shrink-0 gap-2 self-start px-4 py-2 text-sm"
        >
          <Heart
            className={`w-4 h-4 ${
              isSaved ? "fill-brand text-brand" : "text-ink"
            }`}
          />
          {isSaved ? "Saved" : "Save"}
        </button>
      </div>

      {/* Airbnb 5-Photo Bento Grid */}
      <div className="mb-10 grid grid-cols-1 gap-2 overflow-hidden rounded-3xl shadow-card md:h-[460px] md:grid-cols-4 md:grid-rows-2">
        <div
          className={`h-64 overflow-hidden bg-subtle sm:h-80 md:row-span-2 md:h-full ${
            images.length === 1 ? "md:col-span-4" : "md:col-span-2"
          }`}
        >
          <img
            src={images[0].image_url}
            alt={listing.title}
            className="h-full w-full object-cover transition duration-500 ease-out hover:scale-[1.03] hover:brightness-90"
          />
        </div>
        {images.slice(1, 5).map((img) => (
          <div key={img.id} className="hidden h-full overflow-hidden bg-subtle md:block">
            <img
              src={img.image_url}
              alt={listing.title}
              className="h-full w-full object-cover transition duration-500 ease-out hover:scale-[1.03] hover:brightness-90"
            />
          </div>
        ))}
      </div>

      {/* Main Content + Sticky Booking Sidebar */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-3 lg:gap-12 xl:gap-16">
        <div className="min-w-0 space-y-8 lg:col-span-2">
          {/* Host Card with Superhost & Identity Verified Badges */}
          <div className="flex flex-col justify-between gap-4 border-b border-line pb-8 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                {listing.property_type} hosted by {listing.host.name}
              </h2>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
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
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <span className="badge-brand inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold">
                  <Award className="w-3.5 h-3.5" /> Superhost
                </span>
                <span className="badge-success inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" /> Identity verified
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {listing.host.avatar_url && (
                <img
                  src={listing.host.avatar_url}
                  alt={listing.host.name}
                  className="h-14 w-14 rounded-full border-2 border-surface object-cover shadow-lift"
                />
              )}
              <button
                type="button"
                onClick={() => setShowContactModal(true)}
                className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-ink px-4 py-2.5 text-xs font-semibold text-ink transition hover:bg-ink hover:text-canvas"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Contact Host
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="border-b border-line pb-8">
            <h3 className="mb-2.5 text-lg font-semibold tracking-tight">About this place</h3>
            <p className="max-w-prose leading-7 text-body">{listing.description}</p>
          </div>

          {/* Amenities */}
          {amenitiesList.length > 0 && (
            <div className="border-b border-line pb-8">
              <h3 className="mb-4 text-lg font-semibold tracking-tight">What this place offers</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {amenitiesList.map((amenity) => (
                  <div
                    key={amenity}
                    className="flex min-w-0 items-center gap-2.5 rounded-2xl border border-line bg-surface p-3.5 text-sm text-ink transition hover:border-line-strong hover:shadow-card"
                  >
                    <Check className="h-4 w-4 shrink-0 text-brand" />
                    <span>{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews + Leave a Review Form */}
          <div className="space-y-6">
            <h3 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
              <Star className="h-5 w-5 fill-ink" />
              {listing.rating.toFixed(2)} · {listing.reviews.length} reviews
            </h3>

            {/* Write a Review Card */}
            <form
              onSubmit={handleReviewSubmit}
              className="space-y-3 rounded-3xl border border-line bg-subtle p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-semibold text-ink">
                  Leave a review
                </p>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className="cursor-pointer rounded-md p-0.5 transition hover:scale-115"
                    >
                      <Star
                        className={`h-5 w-5 transition ${
                          star <= reviewRating
                            ? "fill-brand text-brand"
                            : "text-line-strong"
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
                className="field"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submittingReview || reviewComment.trim().length < 3}
                  className="btn-dark rounded-full! px-5 py-2.5 text-xs"
                >
                  {submittingReview ? "Posting..." : "Post review"}
                </button>
              </div>
            </form>

            {/* Reviews Grid */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {listing.reviews.map((review) => (
                <div
                  key={review.id}
                  className="panel min-w-0 space-y-3 p-5"
                >
                  <div className="flex items-center gap-3">
                    {review.user.avatar_url && (
                      <img
                        src={review.user.avatar_url}
                        alt={review.user.name}
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    )}
                    <div>
                      <p className="text-sm font-semibold text-ink">
                        {review.user.name}
                      </p>
                      <p className="text-xs text-muted">
                        ★ {review.rating.toFixed(1)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm leading-relaxed break-words text-body">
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
        <div className="modal-overlay">
          <div className="modal-panel max-w-md space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold tracking-tight text-ink">
                Message {listing.host.name}
              </h3>
              <button
                type="button"
                onClick={() => setShowContactModal(false)}
                className="icon-btn p-1.5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 rounded-2xl border border-line bg-subtle p-4 text-sm text-muted">
              <p className="font-semibold text-ink">
                Real-time Messaging — Coming Soon
              </p>
              <p>
                Direct guest-to-host chat is mocked for this release. Superhost{" "}
                <span className="font-medium text-ink">{listing.host.name}</span>{" "}
                typically responds within an hour.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowContactModal(false)}
              className="btn-dark w-full py-3 text-sm"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
