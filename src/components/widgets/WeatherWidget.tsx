"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sun, Cloud, CloudRain, RefreshCw } from "lucide-react";
import { NEPAL_77_DISTRICTS } from "@/modules/weather/districts-data";
import type { DistrictWeatherResult } from "@/modules/weather/service";
import { formatNumberForLocale, getUiStrings, Locale } from "@/lib/i18n";
import { ApiConfig } from "@/config/api-endpoints";
import { DistrictSelector } from "./DistrictSelector";
import { NepalWeatherMap } from "./NepalWeatherMap";

const QUICK_DISTRICTS = [
  { code: "kaski", ne: "पोखरा", en: "Pokhara" },
  { code: "morang", ne: "विराटनगर", en: "Biratnagar" },
  { code: "solukhumbu", ne: "नाम्चे", en: "Namche" },
  { code: "banke", ne: "नेपालगञ्ज", en: "Nepalgunj" },
  { code: "mustang", ne: "मुस्ताङ", en: "Mustang" },
];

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
  const [selectedProvince, setSelectedProvince] = useState<number>(0);
  const [data, setData] = useState<DistrictWeatherResult | null>(initialData ?? null);
  const [loading, setLoading] = useState(!initialData);

  async function loadWeather(code: string) {
    setLoading(true);
    try {
      const res = await fetch(ApiConfig.UTILITIES.WEATHER(code));
      const json = await res.json();
      if (json.success) setData(json.data);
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
  const WeatherIcon =
    !w || w.weatherCode <= 1 ? Sun : w.weatherCode >= 51 ? CloudRain : Cloud;

  const districtList =
    selectedProvince > 0
      ? NEPAL_77_DISTRICTS.filter((d) => d.provinceNumber === selectedProvince)
      : NEPAL_77_DISTRICTS.slice(0, 18);

  return (
    <section className="flex h-full flex-col justify-between rounded-[var(--radius-sm)] border border-[var(--color-border)] bg-[var(--color-bg)] p-5">
      <div>
        {/* Header */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[var(--color-text-primary)]">
            {locale === "ne" ? "नेपाल मौसम (७७ जिल्ला)" : "Nepal Weather (77 Districts)"}
          </h2>
          {compact && (
            <Link
              href={`/${locale}/weather`}
              className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
            >
              {locale === "ne" ? "सबै ७७ जिल्ला" : "All 77"}
            </Link>
          )}
        </div>

        {/* Row 1: District Dropdown + Quick City Pills */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[var(--color-border)] pb-3">
          <div className="w-full sm:w-48">
            <DistrictSelector
              locale={locale}
              districts={NEPAL_77_DISTRICTS}
              value={districtCode}
              onChange={(code) => {
                setSelectedProvince(0);
                setDistrictCode(code);
              }}
            />
          </div>
          {QUICK_DISTRICTS.map((q) => (
            <button
              key={q.code}
              type="button"
              onClick={() => {
                setSelectedProvince(0);
                setDistrictCode(q.code);
              }}
              className={`mds-interactive mds-press rounded-[var(--radius-sm)] border px-2.5 py-1.5 text-xs font-medium ${
                districtCode === q.code
                  ? "border-[var(--color-primary)] bg-[var(--color-primary-subtle)] font-semibold text-[var(--color-primary)]"
                  : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
              }`}
            >
              {locale === "ne" ? q.ne : q.en}
            </button>
          ))}
        </div>

        {/* Row 2: Side-by-Side Temperature/Details (Left) + Clean 7-Province Nepal Map (Right) */}
        <div className="mt-4 grid items-center gap-4 sm:grid-cols-12">
          <div className="space-y-4 sm:col-span-6">
            {loading ? (
              <div className="flex items-center gap-2 py-4 text-xs text-[var(--color-text-muted)]">
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                {locale === "ne" ? "मौसम विवरण लोड हुँदैछ..." : "Loading weather..."}
              </div>
            ) : data?.available && w ? (
              <div key={data.district.code} className="mds-fade-in flex items-start gap-3">
                <WeatherIcon className="mt-0.5 h-11 w-11 shrink-0 text-[var(--color-accent)]" />
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold leading-none text-[var(--color-text-primary)]">
                      {formatNumberForLocale(w.temperatureC, locale)}°C
                    </span>
                    <span className="text-sm font-bold text-[var(--color-text-primary)]">
                      {locale === "ne" ? w.conditionNe : w.conditionEn}
                    </span>
                  </div>
                  <div className="mt-1.5 space-y-0.5 text-xs text-[var(--color-text-secondary)]">
                    <div>
                      {ui.wind}:{" "}
                      {w.windSpeedKmh !== null
                        ? `${formatNumberForLocale(w.windSpeedKmh, locale)} km/h`
                        : "—"}{" "}
                      · {ui.humidity}:{" "}
                      {w.humidity !== null ? `${formatNumberForLocale(w.humidity, locale)}%` : "—"}
                    </div>
                    <div>
                      {ui.feelsLike}:{" "}
                      {w.feelsLikeC !== null ? `${formatNumberForLocale(w.feelsLikeC, locale)}°C` : "—"}
                      {" · "}
                      {data.district.headquartersEn}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="py-3 text-xs text-[var(--color-text-muted)]">
                {locale === "ne"
                  ? "अहिले मौसम विवरण उपलब्ध छैन।"
                  : "Weather data temporarily unavailable."}
              </p>
            )}

            {/* District List under Weather Info (exact mockup placement) */}
            <div className="border-t border-[var(--color-border)] pt-3">
              <div className="mb-1 flex items-center justify-between text-xs font-bold text-[var(--color-text-primary)]">
                <span>
                  {selectedProvince > 0
                    ? locale === "ne"
                      ? `प्रदेश ${formatNumberForLocale(selectedProvince, "ne")} का जिल्लाहरू`
                      : `Province ${selectedProvince} Districts`
                    : locale === "ne"
                      ? "७७ जिल्लाको मौसम विवरण"
                      : "77 Districts Weather Status"}
                </span>
                {selectedProvince > 0 && (
                  <button
                    type="button"
                    onClick={() => setSelectedProvince(0)}
                    className="text-[11px] font-medium text-[var(--color-primary)] hover:underline"
                  >
                    {locale === "ne" ? "सबै" : "Reset"}
                  </button>
                )}
              </div>
              <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                {districtList.map((d, idx) => (
                  <span key={d.code}>
                    {idx > 0 && ", "}
                    <button
                      type="button"
                      onClick={() => setDistrictCode(d.code)}
                      className={`hover:text-[var(--color-primary)] hover:underline ${
                        d.code === districtCode ? "font-bold text-[var(--color-primary)]" : ""
                      }`}
                    >
                      {locale === "ne" ? d.nameNe : d.nameEn}
                    </button>
                  </span>
                ))}
              </p>
            </div>
          </div>

          <div className="sm:col-span-6">
            <NepalWeatherMap
              locale={locale}
              selectedCode={districtCode}
              onSelectDistrict={(code) => {
                setSelectedProvince(0);
                setDistrictCode(code);
              }}
              selectedTempLabel={
                data?.available && w
                  ? `${formatNumberForLocale(w.temperatureC, locale)}°C`
                  : null
              }
              selectedCondition={
                data?.available && w
                  ? locale === "ne"
                    ? w.conditionNe
                    : w.conditionEn
                  : null
              }
              compact={compact}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
