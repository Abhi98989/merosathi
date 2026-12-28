"use client";

import { FormEvent, useEffect, useState } from "react";
import { NEPAL_77_DISTRICTS } from "@/modules/weather/districts-data";

export default function AdminSettingsPage() {
  const [form, setForm] = useState({
    siteNameNe: "मेरो डिजिटल साथी",
    siteNameEn: "Mero Digital Sathi",
    taglineNe: "",
    taglineEn: "",
    contactEmail: "",
    addressNe: "",
    addressEn: "",
    defaultWeatherDistrict: "kathmandu",
    weatherCacheTtlMinutes: 30,
    defaultLanguage: "NE",
  });
  const [saved, setSaved] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data) {
          setForm({
            siteNameNe: json.data.siteNameNe || "",
            siteNameEn: json.data.siteNameEn || "",
            taglineNe: json.data.taglineNe || "",
            taglineEn: json.data.taglineEn || "",
            contactEmail: json.data.contactEmail || "",
            addressNe: json.data.addressNe || "",
            addressEn: json.data.addressEn || "",
            defaultWeatherDistrict: json.data.defaultWeatherDistrict || "kathmandu",
            weatherCacheTtlMinutes: json.data.weatherCacheTtlMinutes || 30,
            defaultLanguage: json.data.defaultLanguage || "NE",
          });
        }
      });
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSaved(null);
    const res = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const json = await res.json();
    setSaved(json.success ? "Settings saved successfully." : json?.error?.message || "Save failed");
  }

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="text-2xl font-bold">Website Branding & Weather Settings</h1>
      <form
        onSubmit={onSubmit}
        className="space-y-4 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
              Site Name (Nepali)
            </label>
            <input
              required
              value={form.siteNameNe}
              onChange={(e) => setForm({ ...form, siteNameNe: e.target.value })}
              className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
              Site Name (English)
            </label>
            <input
              required
              value={form.siteNameEn}
              onChange={(e) => setForm({ ...form, siteNameEn: e.target.value })}
              className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
              Tagline (Nepali)
            </label>
            <input
              required
              value={form.taglineNe}
              onChange={(e) => setForm({ ...form, taglineNe: e.target.value })}
              className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
              Tagline (English)
            </label>
            <input
              required
              value={form.taglineEn}
              onChange={(e) => setForm({ ...form, taglineEn: e.target.value })}
              className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
              Default Weather District (77 Districts)
            </label>
            <select
              value={form.defaultWeatherDistrict}
              onChange={(e) => setForm({ ...form, defaultWeatherDistrict: e.target.value })}
              className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            >
              {NEPAL_77_DISTRICTS.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.nameEn} ({d.nameNe})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
              Weather Cache TTL (minutes)
            </label>
            <input
              type="number"
              min={5}
              max={1440}
              value={form.weatherCacheTtlMinutes}
              onChange={(e) =>
                setForm({ ...form, weatherCacheTtlMinutes: Number(e.target.value) })
              }
              className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[var(--color-text-muted)]">
              Contact Email
            </label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              className="w-full rounded border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          className="rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--color-primary-foreground)] hover:bg-[var(--color-primary-hover)]"
        >
          Save Settings
        </button>
        {saved && <p className="text-xs text-[var(--color-primary)]">{saved}</p>}
      </form>
    </div>
  );
}
