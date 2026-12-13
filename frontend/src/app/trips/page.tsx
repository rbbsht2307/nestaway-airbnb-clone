"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Calendar, Users, MapPin, XCircle } from "lucide-react";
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">My Trips</h1>
      <p className="text-sm text-gray-500 mb-8">
        View your upcoming stays and manage reservations.
      </p>

      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div key={i} className="h-36 rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : trips.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-gray-200 rounded-2xl">
          <p className="text-lg font-semibold text-gray-900">No trips booked yet</p>
          <p className="text-sm text-gray-500 mt-1">
            Time to dust off your bags and start planning your next adventure.
          </p>
          <Link
            href="/"
            className="mt-5 inline-block px-6 py-2.5 rounded-full bg-[#FF385C] text-white text-sm font-semibold hover:bg-[#e31c5f]"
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
                className="flex flex-col sm:flex-row gap-5 p-4 bg-white border border-gray-200 rounded-2xl shadow-sm"
              >
                <Link
                  href={`/listings/${trip.listing_id}`}
                  className="sm:w-52 h-40 shrink-0 rounded-xl overflow-hidden bg-gray-100"
                >
                  <img
                    src={cover}
                    alt={trip.listing?.title || "Listing"}
                    className="w-full h-full object-cover hover:scale-105 transition"
                  />
                </Link>

                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <Link
                        href={`/listings/${trip.listing_id}`}
                        className="text-lg font-semibold text-gray-900 hover:underline"
                      >
                        {trip.listing?.title || `Listing #${trip.listing_id}`}
                      </Link>
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                          isCancelled
                            ? "bg-red-50 text-red-700"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {trip.status}
                      </span>
                    </div>

                    {trip.listing?.location && (
                      <p className="flex items-center gap-1 text-sm text-gray-500 mt-1">
                        <MapPin className="w-4 h-4" /> {trip.listing.location}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700 mt-3">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        {trip.check_in} → {trip.check_out}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Users className="w-4 h-4 text-gray-500" />
                        {trip.guests_count}{" "}
                        {trip.guests_count === 1 ? "guest" : "guests"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-100">
                    <p className="text-base font-bold text-gray-900">
                      Total: ${trip.total_price.toFixed(2)}
                    </p>

                    {!isCancelled && (
                      <button
                        type="button"
                        disabled={cancellingId === trip.id}
                        onClick={() => handleCancel(trip.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-red-200 text-red-600 hover:bg-red-50 text-sm font-medium disabled:opacity-50 cursor-pointer"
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
