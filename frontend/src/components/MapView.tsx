"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Listing } from "@/lib/types";

const CITY_COORDS: Record<string, [number, number]> = {
  goa: [15.2993, 74.124],
  manali: [32.2432, 77.1892],
  udaipur: [24.5854, 73.7125],
  "new york": [40.7233, -74.003],
  malibu: [34.0259, -118.7798],
  queenstown: [-45.0312, 168.6626],
  bali: [-8.4095, 115.1889],
  tokyo: [35.6595, 139.7004],
  santorini: [36.3932, 25.4615],
  shimla: [31.1048, 77.1734],
  positano: [40.6281, 14.485],
  paris: [48.8566, 2.3522],
};

function getCoords(location: string, id: number): [number, number] {
  const lower = location.toLowerCase();
  for (const [city, coords] of Object.entries(CITY_COORDS)) {
    if (lower.includes(city)) return coords;
  }
  return [20 + (id % 15), 72 + (id % 10)];
}

export default function MapView({ listings }: { listings: Listing[] }) {
  const mapRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<L.Map | null>(null);

  useEffect(() => {
    if (!mapRef.current) return;

    if (!instanceRef.current) {
      instanceRef.current = L.map(mapRef.current, {
        center: [25, 30],
        zoom: 2,
        scrollWheelZoom: true,
      });

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
      }).addTo(instanceRef.current);
    }

    const map = instanceRef.current;

    map.eachLayer((layer) => {
      if (layer instanceof L.Marker) map.removeLayer(layer);
    });

    const bounds: [number, number][] = [];

    listings.forEach((listing) => {
      const coords = getCoords(listing.location, listing.id);
      bounds.push(coords);

      const priceIcon = L.divIcon({
        className: "custom-price-pin",
        html: `<div style="background:#ffffff;color:#111827;font-weight:700;font-size:13px;padding:5px 10px;border-radius:9999px;border:1px solid #d1d5db;box-shadow:0 2px 8px rgba(0,0,0,0.18);white-space:nowrap;">$${listing.price_per_night}</div>`,
        iconSize: [60, 30],
        iconAnchor: [30, 15],
      });

      const cover =
        listing.images?.[0]?.image_url ||
        "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=400&q=80";

      L.marker(coords, { icon: priceIcon })
        .addTo(map)
        .bindPopup(
          `<div style="width:200px;font-family:sans-serif;">
            <img src="${cover}" style="width:100%;height:110px;object-fit:cover;border-radius:10px;margin-bottom:6px;" />
            <div style="font-weight:600;font-size:13px;color:#111;">${listing.location}</div>
            <div style="font-size:12px;color:#555;margin:2px 0;">${listing.title}</div>
            <div style="font-weight:700;font-size:13px;margin-top:4px;">$${listing.price_per_night} / night · ★ ${listing.rating.toFixed(2)}</div>
            <a href="/listings/${listing.id}" style="display:inline-block;margin-top:6px;color:#FF385C;font-weight:600;font-size:12px;text-decoration:none;">View stay →</a>
          </div>`
        );
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 6 });
    }
  }, [listings]);

  useEffect(() => {
    return () => {
      instanceRef.current?.remove();
      instanceRef.current = null;
    };
  }, []);

  return (
    <div
      ref={mapRef}
      className="w-full h-[65vh] rounded-2xl overflow-hidden border border-gray-200 shadow-sm z-0"
    />
  );
}
