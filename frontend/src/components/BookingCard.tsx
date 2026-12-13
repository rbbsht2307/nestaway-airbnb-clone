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
      <div className="rounded-3xl border border-line bg-surface p-5 shadow-lift lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto xl:p-6">
        {/* Header: Price & Rating */}
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="text-[1.75rem] font-bold tracking-tight tabular-nums text-ink">
              {formatPrice(listing.price_per_night)}
            </span>{" "}
            <span className="text-sm text-muted">night</span>
          </div>
          <div className="flex items-center gap-1 text-sm font-medium text-ink">
            <Star className="h-4 w-4 fill-ink text-ink" />
            <span>{listing.rating.toFixed(2)}</span>
            <span className="text-line-strong">·</span>
            <span className="text-muted underline underline-offset-4">
              {listing.reviews.length} reviews
            </span>
          </div>
        </div>

        {/* Selected Dates Summary */}
        <div className="mb-3 grid grid-cols-2 overflow-hidden rounded-2xl border border-line-strong text-xs">
          <div className="border-r border-line-strong p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
              Check-in
            </p>
            <p className="mt-0.5 text-sm font-medium text-ink">
              {range?.from ? format(range.from, "MMM d, yyyy") : "Add date"}
            </p>
          </div>
          <div className="p-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
              Check-out
            </p>
            <p className="mt-0.5 text-sm font-medium text-ink">
              {range?.to ? format(range.to, "MMM d, yyyy") : "Add date"}
            </p>
          </div>
        </div>

        {/* Calendar */}
        <div className="booking-calendar mb-4 flex justify-center rounded-2xl border border-line p-2">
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
        <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-line-strong p-3.5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
              Guests
            </p>
            <p className="text-sm font-medium text-ink">
              {guests} {guests === 1 ? "guest" : "guests"}{" "}
              <span className="font-normal text-muted">
                (max {listing.max_guests})
              </span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGuests((g) => Math.max(1, g - 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line-strong transition hover:border-ink hover:bg-subtle"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setGuests((g) => Math.min(listing.max_guests, g + 1))}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line-strong transition hover:border-ink hover:bg-subtle"
            >
              +
            </button>
          </div>
        </div>

        {error && !showCheckout && (
          <div className="alert-error mb-4 flex items-start gap-2 p-3">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {confirmed ? (
          <div className="badge-success space-y-3 rounded-2xl border border-emerald-200 p-4 dark:border-emerald-500/30">
            <div className="flex items-center gap-2 font-semibold">
              <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <span>Reservation confirmed!</span>
            </div>
            <p className="text-sm">
              You&apos;re all set for {nights} {nights === 1 ? "night" : "nights"} at{" "}
              <span className="font-semibold">{listing.location}</span>.
            </p>
            <button
              type="button"
              onClick={() => router.push("/trips")}
              className="btn-dark w-full py-2.5 text-sm"
            >
              View in My Trips
            </button>
          </div>
        ) : (
          <button
            type="button"
            disabled={nights <= 0}
            onClick={openCheckout}
            className="btn-brand w-full py-3.5"
          >
            Reserve
          </button>
        )}

        <p className="mt-3 text-center text-xs text-muted">
          You won&apos;t be charged yet (mock checkout)
        </p>

        {/* Price Breakdown */}
        {nights > 0 && (
          <div className="mt-5 space-y-3 border-t border-line pt-5 text-sm tabular-nums">
            <div className="flex justify-between gap-3 text-body">
              <span className="underline decoration-line-strong underline-offset-4">
                {formatPrice(listing.price_per_night)} × {nights}{" "}
                {nights === 1 ? "night" : "nights"}
              </span>
              <span>{formatPrice(subtotal, true)}</span>
            </div>
            <div className="flex justify-between gap-3 text-body">
              <span className="underline decoration-line-strong underline-offset-4">Nestaway service fee (12%)</span>
              <span>{formatPrice(serviceFee, true)}</span>
            </div>
            <div className="flex justify-between gap-3 border-t border-line pt-4 text-lg font-bold tracking-tight text-ink">
              <span>Total ({currency})</span>
              <span>{formatPrice(total, true)}</span>
            </div>
          </div>
        )}
      </div>

      {/* Modern Mocked Checkout Modal */}
      {showCheckout && range?.from && range?.to && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-lg">
            <div className="mb-5 flex items-center justify-between border-b border-line pb-4">
              <h2 className="text-xl font-bold tracking-tight text-ink">Confirm and pay</h2>
              <button
                type="button"
                onClick={() => setShowCheckout(false)}
                className="icon-btn p-2"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mb-6 flex gap-4 rounded-2xl border border-line bg-subtle p-3.5">
              <img
                src={
                  listing.images?.[0]?.image_url ||
                  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80"
                }
                alt={listing.title}
                className="h-20 w-20 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0">
                <p className="text-xs text-muted">{listing.property_type}</p>
                <p className="truncate text-sm font-semibold text-ink">
                  {listing.title}
                </p>
                <p className="mt-1 text-xs text-muted">
                  {format(range.from, "MMM d")} – {format(range.to, "MMM d, yyyy")} ·{" "}
                  {guests} {guests === 1 ? "guest" : "guests"}
                </p>
                <p className="mt-1 text-xs font-semibold text-ink">
                  ★ {listing.rating.toFixed(2)} ({listing.reviews.length} reviews)
                </p>
              </div>
            </div>

            <form onSubmit={handleConfirmAndPay} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-2 text-sm font-semibold text-ink">
                  <CreditCard className="h-4 w-4 text-brand" />
                  Pay with test card
                </span>
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300">
                  Demo / Mock Payment
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted">
                    Cardholder name
                  </label>
                  <input
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    className="field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-muted">
                    Card number
                  </label>
                  <input
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    className="field font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted">
                      Expiration
                    </label>
                    <input
                      defaultValue="12 / 28"
                      className="field"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-muted">
                      CVV
                    </label>
                    <input
                      defaultValue="123"
                      className="field"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 rounded-2xl border border-line bg-subtle p-4 text-sm tabular-nums">
                <div className="flex justify-between gap-3 text-muted">
                  <span>
                    {formatPrice(listing.price_per_night)} × {nights} nights
                  </span>
                  <span>{formatPrice(subtotal, true)}</span>
                </div>
                <div className="flex justify-between gap-3 text-muted">
                  <span>Nestaway service fee (12%)</span>
                  <span>{formatPrice(serviceFee, true)}</span>
                </div>
                <div className="flex justify-between gap-3 border-t border-line pt-3 text-base font-bold text-ink">
                  <span>Total ({currency})</span>
                  <span>{formatPrice(total, true)}</span>
                </div>
              </div>

              {error && (
                <div className="alert-error flex items-center gap-2 p-3">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="btn-brand w-full py-4"
              >
                <Lock className="w-4 h-4" />
                {submitting
                  ? "Confirming booking..."
                  : `Confirm and pay ${formatPrice(total, true)}`}
              </button>

              <p className="flex items-center justify-center gap-1 text-center text-xs text-muted">
                <ShieldCheck className="w-3.5 h-3.5" /> Simulated checkout — no real card is charged
              </p>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
