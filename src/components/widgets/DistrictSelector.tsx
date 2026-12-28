"use client";

import { NepalDistrictSeed } from "@/modules/weather/districts-data";
import { Locale } from "@/lib/i18n";

export function DistrictSelector({
  locale,
  districts,
  value,
  onChange,
}: {
  locale: Locale;
  districts: readonly NepalDistrictSeed[];
  value: string;
  onChange: (code: string) => void;
}) {
  const byProvince = new Map<number, NepalDistrictSeed[]>();
  for (const d of districts) {
    const list = byProvince.get(d.provinceNumber) ?? [];
    list.push(d);
    byProvince.set(d.provinceNumber, list);
  }

  return (
    <select
      aria-label={locale === "ne" ? "जिल्ला छान्नुहोस्" : "Select Nepal district"}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text-primary)] focus:border-[var(--color-primary)]"
    >
      {Array.from(byProvince.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([provNum, list]) => {
          const sample = list[0];
          const label =
            locale === "ne"
              ? `${sample?.provinceNe ?? ""} प्रदेश (${list.length})`
              : `${sample?.provinceEn ?? ""} Province (${list.length})`;
          return (
            <optgroup key={provNum} label={label}>
              {list.map((d) => (
                <option key={d.code} value={d.code}>
                  {locale === "ne" ? `${d.nameNe} (${d.nameEn})` : `${d.nameEn} (${d.nameNe})`}
                </option>
              ))}
            </optgroup>
          );
        })}
    </select>
  );
}
