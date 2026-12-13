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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Host Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your properties and track incoming guest reservations.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#FF385C] hover:bg-[#e31c5f] text-white text-sm font-semibold shadow-sm transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add New Listing
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="p-5 rounded-2xl border border-gray-200 bg-white flex items-center gap-4">
          <div className="p-3 rounded-xl bg-rose-50 text-[#FF385C]">
            <Home className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">Active Listings</p>
            <p className="text-2xl font-bold text-gray-900">{listings.length}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-gray-200 bg-white flex items-center gap-4">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">Confirmed Bookings</p>
            <p className="text-2xl font-bold text-gray-900">{confirmedBookings.length}</p>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-gray-200 bg-white flex items-center gap-4">
          <div className="p-3 rounded-xl bg-green-50 text-green-600">
            <DollarSign className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs font-medium uppercase text-gray-500">Total Revenue</p>
            <p className="text-2xl font-bold text-gray-900">
              ${totalRevenue.toFixed(2)}
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-gray-200 mb-6">
        <button
          type="button"
          onClick={() => setTab("listings")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition cursor-pointer ${
            tab === "listings"
              ? "border-gray-900 text-gray-900"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          My Listings ({listings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("bookings")}
          className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition cursor-pointer ${
            tab === "bookings"
              ? "border-gray-900 text-gray-900"
              : "border-transparent text-gray-500 hover:text-gray-900"
          }`}
        >
          Incoming Bookings ({bookings.length})
        </button>
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : tab === "listings" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {listings.map((listing) => {
            const cover =
              listing.images?.[0]?.image_url ||
              "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1000&q=80";
            return (
              <div
                key={listing.id}
                className="flex gap-4 p-4 rounded-2xl border border-gray-200 bg-white"
              >
                <Link
                  href={`/listings/${listing.id}`}
                  className="w-28 h-28 rounded-xl overflow-hidden shrink-0 bg-gray-100"
                >
                  <img
                    src={cover}
                    alt={listing.title}
                    className="w-full h-full object-cover"
                  />
                </Link>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <Link
                      href={`/listings/${listing.id}`}
                      className="font-semibold text-gray-900 hover:underline truncate block"
                    >
                      {listing.title}
                    </Link>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {listing.location} · {listing.category}
                    </p>
                    <p className="text-sm font-bold text-gray-900 mt-1.5">
                      ${listing.price_per_night}{" "}
                      <span className="font-normal text-gray-500">/ night</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 mt-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(listing)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-gray-300 text-xs font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(listing.id, listing.title)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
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
        <div className="text-center py-16 border border-dashed border-gray-200 rounded-2xl text-gray-500">
          No incoming bookings yet.
        </div>
      ) : (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <div
              key={booking.id}
              className="p-4 rounded-2xl border border-gray-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/listings/${booking.listing_id}`}
                    className="font-semibold text-gray-900 hover:underline"
                  >
                    {booking.listing?.title || `Listing #${booking.listing_id}`}
                  </Link>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                      booking.status === "cancelled"
                        ? "bg-red-50 text-red-700"
                        : "bg-green-50 text-green-700"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mt-1.5">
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
                <span className="font-bold text-gray-900">
                  ${booking.total_price.toFixed(2)}
                </span>
                {booking.status === "confirmed" && (
                  <button
                    type="button"
                    onClick={() => handleCancelBooking(booking.id)}
                    className="px-3 py-1.5 rounded-full border border-red-200 text-xs font-medium text-red-600 hover:bg-red-50 cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-xl font-bold text-gray-900">
                {editingId ? "Edit Listing" : "Create New Listing"}
              </h2>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-full hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 text-red-700 text-sm">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveListing} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Title
                </label>
                <input
                  required
                  minLength={3}
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Modern Lakeside Villa"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Location
                  </label>
                  <input
                    required
                    value={form.location}
                    onChange={(e) => setForm({ ...form, location: e.target.value })}
                    placeholder="e.g. Goa, India"
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900 bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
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
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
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
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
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
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1">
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
                    className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Property Type
                </label>
                <input
                  required
                  value={form.property_type}
                  onChange={(e) =>
                    setForm({ ...form, property_type: e.target.value })
                  }
                  placeholder="e.g. Entire villa, Treehouse, Entire loft"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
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
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Amenities (comma-separated)
                </label>
                <input
                  value={form.amenities}
                  onChange={(e) =>
                    setForm({ ...form, amenities: e.target.value })
                  }
                  placeholder="Wifi,Pool,Kitchen,Air conditioning"
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:border-gray-900"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">
                  Image URLs (one per line)
                </label>
                <textarea
                  rows={3}
                  value={form.image_urls}
                  onChange={(e) =>
                    setForm({ ...form, image_urls: e.target.value })
                  }
                  placeholder="https://images.unsplash.com/..."
                  className="w-full border border-gray-300 rounded-xl px-3 py-2 text-xs font-mono outline-none focus:border-gray-900"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-5 py-2 rounded-full border border-gray-300 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2 rounded-full bg-[#FF385C] hover:bg-[#e31c5f] text-white text-sm font-semibold disabled:opacity-50 cursor-pointer"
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
