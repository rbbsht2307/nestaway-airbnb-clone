"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Users, MapPin, XCircle, Luggage } from "lucide-react";
import { cancelBooking, getGuestTrips } from "@/lib/api";
import { Booking } from "@/lib/types";

export default function TripsPage() {
  const [trips, setTrips] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancellingId, setCancellingId] = useState<number | null>(null);

  const loadTrips = async () => {
    setLoading(true);
    try {
      const data = await getGuestTrips(1);
      setTrips(data);
    } catch (err) {
      console.error("Failed to load trips:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTrips();
  }, []);

  const handleCancel = async (bookingId: number) => {
    if (!confirm("Are you sure you want to cancel this reservation?")) return;
    setCancellingId(bookingId);
    try {
      await cancelBooking(bookingId);
      setTrips((prev) =>
        prev.map((t) =>
          t.id === bookingId ? { ...t, status: "cancelled" } : t
        )
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Could not cancel booking");
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="mb-2 text-3xl font-bold tracking-tight text-ink">My Trips</h1>
      <p className="mb-8 text-sm text-muted">
        View your upcoming stays and manage reservations.
      </p>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="skeleton h-48 rounded-3xl!" />
          ))}
        </div>
      ) : trips.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Luggage className="h-7 w-7" />
          </div>
          <p className="text-lg font-semibold tracking-tight text-ink">No trips booked yet</p>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Time to dust off your bags and start planning your next adventure.
          </p>
          <Link
            href="/"
            className="btn-brand mt-6 rounded-full! px-6 py-2.5 text-sm"
          >
            Start exploring
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {trips.map((trip) => {
            const cover =
              trip.listing?.images?.[0]?.image_url ||
              "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80";
            const isCancelled = trip.status === "cancelled";

            return (
              <div
                key={trip.id}
                className="panel flex flex-col gap-5 rounded-3xl! p-4 transition duration-300 hover:shadow-lift sm:flex-row"
              >
                <Link
                  href={`/listings/${trip.listing_id}`}
                  className="h-48 shrink-0 overflow-hidden rounded-2xl bg-subtle sm:h-auto sm:min-h-44 sm:w-56"
                >
                  <img
                    src={cover}
                    alt={trip.listing?.title || "Listing"}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </Link>

                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/listings/${trip.listing_id}`}
                        className="text-lg font-semibold tracking-tight text-ink hover:underline"
                      >
                        {trip.listing?.title || `Listing #${trip.listing_id}`}
                      </Link>
                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          isCancelled ? "badge-danger" : "badge-success"
                        }`}
                      >
                        {trip.status}
                      </span>
                    </div>

                    {trip.listing?.location && (
                      <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                        <MapPin className="w-4 h-4" /> {trip.listing.location}
                      </p>
                    )}

                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-body">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="h-4 w-4 text-muted" />
                        {trip.check_in} → {trip.check_out}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-muted" />
                        {trip.guests_count}{" "}
                        {trip.guests_count === 1 ? "guest" : "guests"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                    <p className="text-base font-bold tabular-nums text-ink">
                      Total: ${trip.total_price.toFixed(2)}
                    </p>

                    {!isCancelled && (
                      <button
                        type="button"
                        disabled={cancellingId === trip.id}
                        onClick={() => handleCancel(trip.id)}
                        className="btn-danger px-4 py-2 text-sm"
                      >
                        <XCircle className="w-4 h-4" />
                        {cancellingId === trip.id
                          ? "Cancelling..."
                          : "Cancel reservation"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
