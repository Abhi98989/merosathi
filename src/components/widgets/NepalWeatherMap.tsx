"use client";

import dynamic from "next/dynamic";
import type { NepalLeafletMapProps } from "./NepalLeafletMap";

const DynamicLeafletMap = dynamic(() => import("./NepalLeafletMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-56 w-full items-center justify-center rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-surface)] text-xs text-[var(--color-text-muted)]">
      Loading Nepal map...
    </div>
  ),
});

export function NepalWeatherMap(props: NepalLeafletMapProps) {
  return <DynamicLeafletMap {...props} />;
}
