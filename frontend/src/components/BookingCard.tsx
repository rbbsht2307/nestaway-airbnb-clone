"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { DayPicker, DateRange } from "react-day-picker";
import "react-day-picker/style.css";
import { differenceInDays, format, parseISO, subDays } from "date-fns";
import {
  Star,
  CheckCircle2,
  AlertCircle,
  CreditCard,
  Lock,
  X,
  ShieldCheck,
} from "lucide-react";
import { createBooking } from "@/lib/api";
import { BlockedDateRange, ListingDetail } from "@/lib/types";
import { useToast } from "./ToastProvider";
import { useCurrency } from "./CurrencyProvider";

interface BookingCardProps {
  listing: ListingDetail;
  blockedRanges: BlockedDateRange[];
}

export default function BookingCard({ listing, blockedRanges }: BookingCardProps) {
  const router = useRouter();
  const { showToast } = useToast();
  const { currency, formatPrice } = useCurrency();

  const [range, setRange] = useState<DateRange | undefined>();
  const [guests, setGuests] = useState(1);
  const [showCheckout, setShowCheckout] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmed, setConfirmed] = useState(false);

  const [cardName, setCardName] = useState("Aarav Sharma");
  const [cardNumber, setCardNumber] = useState("4242 •••• •••• 4242");

  const disabledDates = [
    { before: new Date() },
    ...blockedRanges.map((b) => ({
      from: parseISO(b.check_in),
      to: subDays(parseISO(b.check_out), 1),
    })),
  ];

  const nights =
    range?.from && range?.to ? differenceInDays(range.to, range.from) : 0;
  const subtotal = nights * listing.price_per_night;
  const serviceFee = Math.round(subtotal * 0.12 * 100) / 100;
  const total = Math.round((subtotal + serviceFee) * 100) / 100;

  const openCheckout = () => {
    if (!range?.from || !range?.to || nights <= 0) {
      setError("Please select check-in and check-out dates.");
      return;
    }
    setError("");
    setShowCheckout(true);
  };

  const handleConfirmAndPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!range?.from || !range?.to) return;

    setSubmitting(true);
    setError("");
    try {
      await createBooking({
        listing_id: listing.id,
        check_in: format(range.from, "yyyy-MM-dd"),
        check_out: format(range.to, "yyyy-MM-dd"),
        guests_count: guests,
      });
      setShowCheckout(false);
      setConfirmed(true);
      showToast("Reservation confirmed! Added to My Trips.", "success");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Booking failed";
      setError(msg);
      showToast(msg, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="sticky top-24 bg-white border border-gray-200 rounded-3xl p-6 shadow-xl shadow-gray-200/60">
        {/* Header: Price & Rating */}
        <div className="flex items-baseline justify-between mb-5">
          <div>
            <span className="text-2xl font-bold text-gray-900">
              {formatPrice(listing.price_per_night)}
            </span>{" "}
            <span className="text-gray-500 text-sm">night</span>
          </div>
          <div className="flex items-center gap-1 text-sm font-medium text-gray-800">
            <Star className="w-4 h-4 fill-gray-900 text-gray-900" />
            <span>{listing.rating.toFixed(2)}</span>
            <span className="text-gray-300">·</span>
            <span className="text-gray-500 underline">
              {listing.reviews.length} reviews
            </span>
          </div>
        </div>

        {/* Selected Dates Summary */}
        <div className="grid grid-cols-2 border border-gray-300 rounded-2xl overflow-hidden mb-3 text-xs">
          <div className="p-3 border-r border-gray-300">
            <p className="font-bold uppercase tracking-wide text-[10px] text-gray-500">
              Check-in
            </p>
            <p className="text-sm font-medium text-gray-900 mt-0.5">
              {range?.from ? format(range.from, "MMM d, yyyy") : "Add date"}
            </p>
          </div>
          <div className="p-3">
            <p className="font-bold uppercase tracking-wide text-[10px] text-gray-500">
              Check-out
            </p>
            <p className="text-sm font-medium text-gray-900 mt-0.5">
              {range?.to ? format(range.to, "MMM d, yyyy") : "Add date"}
            </p>
          </div>
        </div>

        {/* Calendar */}
        <div className="flex justify-center border border-gray-200 rounded-2xl p-2 mb-4 overflow-x-auto bg-gray-50/40">
          <DayPicker
            mode="range"
            selected={range}
            onSelect={(val) => {
              setRange(val);
              setError("");
              setConfirmed(false);
            }}
            disabled={disabledDates}
          />
        </div>

        {/* Guests Selector */}
        <div className="border border-gray-300 rounded-2xl p-3.5 mb-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wide text-gray-500">
              Guests
            </p>
            <p className="text-sm font-medium text-gray-900">
              {guests} {guests === 1 ? "guest" : "guests"}{" "}
              <span className="text-gray-400 font-normal">
                (max {listing.max_guests})
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:border-gray-900 transition cursor-pointer"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setGuests((g) => Math.min(listing.max_guests, g + 1))}
              className="w-8 h-8 rounded-full border border-gray-300 flex items-center justify-center hover:border-gray-900 transition cursor-pointer"
            >
              +
            </button>
          </div>
        </div>

        {error && !showCheckout && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {confirmed ? (
          <div className="p-4 rounded-2xl bg-green-50 border border-green-200 text-green-900 space-y-3">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <span>Reservation confirmed!</span>
            </div>
            <p className="text-sm text-green-800">
              You&apos;re all set for {nights} {nights === 1 ? "night" : "nights"} at{" "}
              <span className="font-semibold">{listing.location}</span>.
            </p>
            <button
              type="button"
              onClick={() => router.push("/trips")}
              className="w-full py-2.5 rounded-xl bg-gray-900 text-white text-sm font-semibold hover:bg-gray-800 transition cursor-pointer"
            >
              View in My Trips
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={nights <= 0}
            onClick={openCheckout}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 disabled:opacity-40 text-white font-semibold shadow-md transition cursor-pointer"
          >
            Reserve
          </button>
        )}

        <p className="text-center text-xs text-gray-500 mt-3">
          You won&apos;t be charged yet (mock checkout)
        </p>

        {/* Price Breakdown */}
        {nights > 0 && (
          <div className="mt-5 pt-4 border-t border-gray-200 space-y-2.5 text-sm">
            <div className="flex justify-between text-gray-700">
              <span className="underline">
                {formatPrice(listing.price_per_night)} × {nights}{" "}
                {nights === 1 ? "night" : "nights"}
              </span>
              <span>{formatPrice(subtotal, true)}</span>
            </div>
            <div className="flex justify-between text-gray-700">
              <span className="underline">Nestaway service fee (12%)</span>
              <span>{formatPrice(serviceFee, true)}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 pt-3 border-t border-gray-200 text-base">
              <span>Total ({currency})</span>
              <span>{formatPrice(total, true)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Modern Mocked Checkout Modal */}
      {showCheckout && range?.from && range?.to && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl border border-gray-100 animate-modal">
            <div className="flex items-center justify-between pb-4 border-b border-gray-200 mb-5">
              <h2 className="text-xl font-bold text-gray-900">Confirm and pay</h2>
              <button
                type="button"
                onClick={() => setShowCheckout(false)}
                className="p-2 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-4 p-3.5 rounded-2xl bg-gray-50 border border-gray-200 mb-5">
              <img
                src={
                  listing.images?.[0]?.image_url ||
                  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80"
                }
                alt={listing.title}
                className="w-20 h-20 rounded-xl object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs text-gray-500">{listing.property_type}</p>
                <p className="font-semibold text-sm text-gray-900 truncate">
                  {listing.title}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  {format(range.from, "MMM d")} – {format(range.to, "MMM d, yyyy")} ·{" "}
                  {guests} {guests === 1 ? "guest" : "guests"}
                </p>
                <p className="text-xs font-semibold text-gray-900 mt-1">
                  ★ {listing.rating.toFixed(2)} ({listing.reviews.length} reviews)
                </p>
              </div>
            </div>

            <form onSubmit={handleConfirmAndPay} className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-[#FF385C]" />
                  Pay with test card
                </span>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                  Demo / Mock Payment
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Cardholder name
                  </label>
                  <input
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Card number
                  </label>
                  <input
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm font-mono outline-none focus:border-gray-900"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      Expiration
                    </label>
                    <input
                      defaultValue="12 / 28"
                      className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">
                      CVV
                    </label>
                    <input
                      defaultValue="123"
                      className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-gray-900"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200 space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>
                    {formatPrice(listing.price_per_night)} × {nights} nights
                  </span>
                  <span>{formatPrice(subtotal, true)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Nestaway service fee (12%)</span>
                  <span>{formatPrice(serviceFee, true)}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-200 text-base">
                  <span>Total ({currency})</span>
                  <span>{formatPrice(total, true)}</span>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-red-50 text-red-700 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#E61E4D] via-[#E31C5F] to-[#D70466] hover:opacity-95 disabled:opacity-50 text-white font-semibold flex items-center justify-center gap-2 shadow-md transition cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                {submitting
                  ? "Confirming booking..."
                  : `Confirm and pay ${formatPrice(total, true)}`}
              </button>

              <p className="text-center text-xs text-gray-400 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Simulated checkout — no real card is charged
              </p>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
