"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CloudSun, Droplets, Wind, RefreshCw } from "lucide-react";
import { NEPAL_77_DISTRICTS } from "@/modules/weather/districts-data";
import type { DistrictWeatherResult } from "@/modules/weather/service";
import { formatNumberForLocale, getUiStrings, Locale } from "@/lib/i18n";
import { DistrictSelector } from "./DistrictSelector";

export function WeatherWidget({
  locale,
  initialDistrict = "kathmandu",
  initialData,
  compact = false,
}: {
  locale: Locale;
  initialDistrict?: string;
  initialData?: DistrictWeatherResult | null;
  compact?: boolean;
}) {
  const ui = getUiStrings(locale);
  const [districtCode, setDistrictCode] = useState(initialDistrict);
  const [data, setData] = useState<DistrictWeatherResult | null>(initialData ?? null);
  const [loading, setLoading] = useState(!initialData);

  async function loadWeather(code: string) {
    setLoading(true);
    try {
      const res = await fetch(`/api/v1/weather?district=${encodeURIComponent(code)}`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!initialData || districtCode !== initialDistrict) {
      void loadWeather(districtCode);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [districtCode]);

  const w = data?.weather;

  return (
    <section className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--color-border)] pb-2.5">
        <div className="flex items-center gap-2">
          <CloudSun className="h-4 w-4 text-[var(--color-primary)]" />
          <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
            {ui.allDistrictsWeather}
          </h2>
        </div>
        {compact && (
          <Link
            href={`/${locale}/weather`}
            className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
          >
            {locale === "ne" ? "विस्तृत →" : "Details →"}
          </Link>
        )}
      </div>

      <DistrictSelector
        locale={locale}
        districts={NEPAL_77_DISTRICTS}
        value={districtCode}
        onChange={setDistrictCode}
      />

      <div className="mt-4">
        {loading ? (
          <div className="flex items-center gap-2 py-4 text-xs text-[var(--color-text-muted)]">
            <RefreshCw className="h-3.5 w-3.5 animate-spin" />
            {locale === "ne" ? "मौसम विवरण लोड हुँदैछ..." : "Loading district weather..."}
          </div>
        ) : data?.available && w ? (
          <div key={data.district.code} className="mds-fade-in space-y-3">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-3xl font-bold text-[var(--color-primary)]">
                  {formatNumberForLocale(w.temperatureC, locale)}°C
                </div>
                <div className="text-sm font-medium text-[var(--color-text-primary)]">
                  {locale === "ne" ? w.conditionNe : w.conditionEn}
                </div>
              </div>
              <div className="text-right text-xs text-[var(--color-text-muted)]">
                <div className="font-semibold text-[var(--color-text-primary)]">
                  {locale === "ne" ? data.district.nameNe : data.district.nameEn}
                </div>
                <div>
                  {locale === "ne"
                    ? `${data.district.provinceNe} प्रदेश`
                    : `${data.district.provinceEn} Province`}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-[var(--radius-sm)] bg-[var(--color-surface)] p-2.5 text-xs">
              <div>
                <div className="text-[var(--color-text-muted)]">{ui.feelsLike}</div>
                <div className="font-semibold">
                  {w.feelsLikeC !== null ? `${formatNumberForLocale(w.feelsLikeC, locale)}°C` : "—"}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[var(--color-text-muted)]">
                  <Droplets className="h-3 w-3" /> {ui.humidity}
                </div>
                <div className="font-semibold">
                  {w.humidity !== null ? `${formatNumberForLocale(w.humidity, locale)}%` : "—"}
                </div>
              </div>
              <div>
                <div className="flex items-center gap-1 text-[var(--color-text-muted)]">
                  <Wind className="h-3 w-3" /> {ui.wind}
                </div>
                <div className="font-semibold">
                  {w.windSpeedKmh !== null
                    ? `${formatNumberForLocale(w.windSpeedKmh, locale)} km/h`
                    : "—"}
                </div>
              </div>
            </div>

            {w.stale && (
              <p className="text-[11px] text-[var(--color-warning)]">
                {locale === "ne"
                  ? "पछिल्लो सुरक्षित मौसम विवरण देखाइएको छ।"
                  : "Showing cached weather data while live feed reconnects."}
              </p>
            )}
          </div>
        ) : (
          <div className="rounded-[var(--radius-sm)] bg-[var(--color-surface)] p-3 text-xs text-[var(--color-text-muted)]">
            {locale === "ne"
              ? "अहिले मौसम सेवा उपलब्ध हुन सकेन। कृपया केहीबेरमा पुनः प्रयास गर्नुहोस्।"
              : "Live weather data is temporarily unavailable. Please try again shortly."}
          </div>
        )}
      </div>
    </section>
  );
}
