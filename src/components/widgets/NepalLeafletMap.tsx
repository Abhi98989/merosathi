"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { NEPAL_77_DISTRICTS } from "@/modules/weather/districts-data";
import { Locale } from "@/lib/i18n";

const NEPAL_BOUNDS = L.latLngBounds([26.25, 79.95], [30.55, 88.3]);
const NEPAL_CENTER: [number, number] = [28.3949, 84.124];

export interface NepalLeafletMapProps {
  locale: Locale;
  selectedCode: string;
  onSelectDistrict: (code: string) => void;
  selectedTempLabel?: string | null;
  selectedCondition?: string | null;
  compact?: boolean;
}

export default function NepalLeafletMap({
  locale,
  selectedCode,
  onSelectDistrict,
  selectedTempLabel,
  selectedCondition,
  compact = false,
}: NepalLeafletMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.CircleMarker>>(new Map());
  const onSelectRef = useRef(onSelectDistrict);
  onSelectRef.current = onSelectDistrict;

  // Initialize Leaflet map strictly bounded to Nepal
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: NEPAL_CENTER,
      zoom: compact ? 6 : 7,
      minZoom: 6,
      maxZoom: 11,
      maxBounds: NEPAL_BOUNDS,
      maxBoundsViscosity: 1.0,
      scrollWheelZoom: false,
      attributionControl: true,
    });

    L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
      attribution: "&copy; OpenStreetMap &copy; CARTO",
      subdomains: "abcd",
      maxZoom: 12,
    }).addTo(map);

    map.fitBounds(NEPAL_BOUNDS, { padding: [8, 8] });

    // Plot all 77 Nepal districts
    for (const d of NEPAL_77_DISTRICTS) {
      const marker = L.circleMarker([d.latitude, d.longitude], {
        radius: 4.5,
        color: "#ffffff",
        weight: 1.2,
        fillColor: "#0331a0",
        fillOpacity: 0.85,
      }).addTo(map);

      marker.on("click", () => {
        onSelectRef.current(d.code);
      });

      marker.bindTooltip(
        locale === "ne" ? `${d.nameNe} (${d.headquartersEn})` : `${d.nameEn} (${d.headquartersEn})`,
        { direction: "top", offset: [0, -6] }
      );

      markersRef.current.set(d.code, marker);
    }

    mapRef.current = map;

    const markers = markersRef.current;
    return () => {
      map.remove();
      mapRef.current = null;
      markers.clear();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update active district pin, tooltip, and smooth pan
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const selected =
      NEPAL_77_DISTRICTS.find((d) => d.code === selectedCode) ?? NEPAL_77_DISTRICTS[26]!;

    markersRef.current.forEach((marker, code) => {
      const isSelected = code === selected.code;
      marker.setStyle({
        radius: isSelected ? 8 : 4.2,
        color: isSelected ? "#010f4e" : "#ffffff",
        weight: isSelected ? 2 : 1.2,
        fillColor: isSelected ? "#f9ce03" : "#0331a0",
        fillOpacity: isSelected ? 1 : 0.78,
      });
      if (isSelected) {
        marker.bringToFront();
        const labelName = locale === "ne" ? selected.nameNe : selected.nameEn;
        const details = [selectedTempLabel, selectedCondition].filter(Boolean).join(" · ");
        marker.setTooltipContent(details ? `${labelName}: ${details}` : labelName);
        marker.openTooltip();
      } else {
        marker.closeTooltip();
      }
    });

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const targetZoom = Math.max(map.getZoom(), compact ? 7 : 8);
    if (reducedMotion) {
      map.setView([selected.latitude, selected.longitude], targetZoom, { animate: false });
    } else {
      map.flyTo([selected.latitude, selected.longitude], targetZoom, {
        duration: 0.45,
      });
    }
  }, [selectedCode, selectedTempLabel, selectedCondition, locale, compact]);

  return (
    <div
      ref={containerRef}
      className={`z-0 w-full overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-border)] ${
        compact ? "h-56" : "h-80 sm:h-96"
      }`}
    />
  );
}
