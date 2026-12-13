"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Pencil,
  Trash2,
  Calendar,
  DollarSign,
  Home,
  X,
  Users,
} from "lucide-react";
import {
  createListing,
  deleteListing,
  getHostBookings,
  getListings,
  updateListing,
  cancelBooking,
} from "@/lib/api";
import { Booking, Listing } from "@/lib/types";

const CATEGORIES = [
  "Beachfront",
  "Cabins",
  "Amazing pools",
  "City",
  "Luxe",
  "Trending",
];

const EMPTY_FORM = {
  title: "",
  description: "",
  location: "",
  category: "Beachfront",
  property_type: "Entire home",
  price_per_night: 150,
  max_guests: 4,
  bedrooms: 2,
  bathrooms: 1,
  amenities: "Wifi,Kitchen,Air conditioning,Free parking",
  image_urls:
    "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80",
};

export default function HostDashboardPage() {
  const [tab, setTab] = useState<"listings" | "bookings">("listings");
  const [listings, setListings] = useState<Listing[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state for Create / Edit
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [listingsRes, bookingsRes] = await Promise.all([
        getListings({ host_id: 2, limit: 50 }),
        getHostBookings(2),
      ]);
      setListings(listingsRes.items);
      setBookings(bookingsRes);
    } catch (err) {
      console.error("Host dashboard load error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (listing: Listing) => {
    setEditingId(listing.id);
    setForm({
      title: listing.title,
      description: listing.description,
      location: listing.location,
      category: listing.category,
      property_type: listing.property_type,
      price_per_night: listing.price_per_night,
      max_guests: listing.max_guests,
      bedrooms: listing.bedrooms,
      bathrooms: listing.bathrooms,
      amenities: listing.amenities,
      image_urls: listing.images.map((img) => img.image_url).join("\n"),
    });
    setFormError("");
    setShowModal(true);
  };

  const handleSaveListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");

    const urls = form.image_urls
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter(Boolean);

    const payload = {
      host_id: 2,
      title: form.title.trim(),
      description: form.description.trim(),
      location: form.location.trim(),
      category: form.category,
      property_type: form.property_type.trim(),
      price_per_night: Number(form.price_per_night),
      max_guests: Number(form.max_guests),
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      amenities: form.amenities.trim(),
      image_urls: urls,
    };

    try {
      if (editingId) {
        await updateListing(editingId, payload);
      } else {
        await createListing(payload);
      }
      setShowModal(false);
      await loadData();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Failed to save listing");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    try {
      await deleteListing(id);
      setListings((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete listing");
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    if (!confirm("Cancel this guest booking?")) return;
    try {
      await cancelBooking(bookingId);
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" } : b))
      );
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to cancel booking");
    }
  };

  const confirmedBookings = bookings.filter((b) => b.status === "confirmed");
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.total_price, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-ink">Host Dashboard</h1>
          <p className="mt-1 text-sm text-muted">
            Manage your properties and track incoming guest reservations.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="btn-brand rounded-full! px-5 py-2.5 text-sm"
        >
          <Plus className="w-4 h-4" />
          Add New Listing
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="panel flex items-center gap-4 rounded-3xl! p-5">
          <div className="badge-brand rounded-2xl p-3">
            <Home className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Active Listings</p>
            <p className="text-2xl font-bold tracking-tight tabular-nums text-ink">{listings.length}</p>
          </div>
        </div>

        <div className="panel flex items-center gap-4 rounded-3xl! p-5">
          <div className="rounded-2xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-500/15 dark:text-blue-300">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Confirmed Bookings</p>
            <p className="text-2xl font-bold tracking-tight tabular-nums text-ink">{confirmedBookings.length}</p>
          </div>
        </div>

        <div className="panel flex items-center gap-4 rounded-3xl! p-5">
          <div className="badge-success rounded-2xl p-3">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-muted">Total Revenue</p>
            <p className="text-2xl font-bold tracking-tight tabular-nums text-ink">
              ${totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto border-b border-line">
        <button
          type="button"
          onClick={() => setTab("listings")}
          className={`cursor-pointer whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === "listings"
              ? "border-ink text-ink"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          My Listings ({listings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className={`cursor-pointer whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            tab === "bookings"
              ? "border-ink text-ink"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          Incoming Bookings ({bookings.length})
        </button>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton h-36 rounded-3xl!" />
          ))}
        </div>
      ) : tab === "listings" && listings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">
            <Home className="h-7 w-7" />
          </div>
          <p className="text-lg font-semibold tracking-tight text-ink">No listings yet</p>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Publish your first property to start receiving bookings.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-brand mt-6 rounded-full! px-6 py-2.5 text-sm"
          >
            <Plus className="h-4 w-4" />
            Add New Listing
          </button>
        </div>
      ) : tab === "listings" ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {listings.map((listing) => {
            const cover =
              listing.images?.[0]?.image_url ||
              "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80";
            return (
              <div
                key={listing.id}
                className="panel flex min-w-0 gap-4 rounded-3xl! p-4 transition duration-300 hover:shadow-lift"
              >
                <Link
                  href={`/listings/${listing.id}`}
                  className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-subtle sm:h-28 sm:w-28"
                >
                  <img
                    src={cover}
                    alt={listing.title}
                    className="h-full w-full object-cover transition duration-500 hover:scale-105"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <Link
                      href={`/listings/${listing.id}`}
                      className="block truncate font-semibold tracking-tight text-ink hover:underline"
                    >
                      {listing.title}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted">
                      {listing.location} · {listing.category}
                    </p>
                    <p className="mt-1.5 text-sm font-bold text-ink">
                      ${listing.price_per_night}{" "}
                      <span className="font-normal text-muted">/ night</span>
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEditModal(listing)}
                      className="btn-outline px-3 py-1.5 text-xs"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(listing.id, listing.title)}
                      className="btn-danger px-3 py-1.5 text-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : bookings.length === 0 ? (
        <div className="empty-state text-muted">
          <div className="empty-icon">
            <Calendar className="h-7 w-7" />
          </div>
          No incoming bookings yet.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="panel flex flex-col justify-between gap-4 rounded-3xl! p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/listings/${booking.listing_id}`}
                    className="font-semibold text-ink hover:underline"
                  >
                    {booking.listing?.title || `Listing #${booking.listing_id}`}
                  </Link>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                      booking.status === "cancelled" ? "badge-danger" : "badge-success"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {booking.check_in} → {booking.check_out}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {booking.guests_count} guests
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <span className="font-bold tabular-nums text-ink">
                  ${booking.total_price.toFixed(2)}
                </span>
                {booking.status === "confirmed" && (
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(booking.id)}
                    className="btn-danger px-3 py-1.5 text-xs"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-panel max-w-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-bold tracking-tight text-ink">
                {editingId ? "Edit Listing" : "Create New Listing"}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="icon-btn p-1.5"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="alert-error mb-4 p-3">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveListing} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">
                  Title
                </label>
                <input
                  required
                  minLength={3}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Modern Lakeside Villa"
                  className="field"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">
                    Location
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Goa, India"
                    className="field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="field"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">
                    Price / night ($)
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.price_per_night}
                    onChange={(e) =>
                      setForm({ ...form, price_per_night: Number(e.target.value) })
                    }
                    className="field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">
                    Max Guests
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.max_guests}
                    onChange={(e) =>
                      setForm({ ...form, max_guests: Number(e.target.value) })
                    }
                    className="field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">
                    Bedrooms
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.bedrooms}
                    onChange={(e) =>
                      setForm({ ...form, bedrooms: Number(e.target.value) })
                    }
                    className="field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-muted">
                    Bathrooms
                  </label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={form.bathrooms}
                    onChange={(e) =>
                      setForm({ ...form, bathrooms: Number(e.target.value) })
                    }
                    className="field"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">
                  Property Type
                </label>
                <input
                  required
                  value={form.property_type}
                  onChange={(e) =>
                    setForm({ ...form, property_type: e.target.value })
                  }
                  placeholder="e.g. Entire villa, Treehouse, Entire loft"
                  className="field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">
                  Description
                </label>
                <textarea
                  required
                  minLength={10}
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Describe the space, neighborhood, and highlights..."
                  className="field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">
                  Amenities (comma-separated)
                </label>
                <input
                  value={form.amenities}
                  onChange={(e) =>
                    setForm({ ...form, amenities: e.target.value })
                  }
                  placeholder="Wifi,Pool,Kitchen,Air conditioning"
                  className="field"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-muted">
                  Image URLs (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.image_urls}
                  onChange={(e) =>
                    setForm({ ...form, image_urls: e.target.value })
                  }
                  placeholder="https://images.unsplash.com/..."
                  className="field font-mono text-xs!"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-outline px-5 py-2 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="btn-brand rounded-full! px-6 py-2 text-sm"
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Publish Listing"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
