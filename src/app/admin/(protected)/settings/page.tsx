"use client";

import { FormEvent, useEffect, useState } from "react";
import { Save } from "lucide-react";
import { cmsSettingsService } from "@/services/cms.service";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";
import { AlertBanner, PageHeader } from "@/components/admin/AdminPrimitives";

interface SettingsState {
  site_name: string;
  site_logo: string;
  site_description: string;
  default_language: "ne" | "en";
  supported_languages: string[];
  contact_email: string;
  contact_phone: string;
  facebook: string;
  youtube: string;
  instagram: string;
  x: string;
  footer_copyright: string;
  footer_tagline: string;
  seo_title: string;
  seo_description: string;
}

const DEFAULT_STATE: SettingsState = {
  site_name: "Mero Digital Sathi",
  site_logo: "/brand/logo.png",
  site_description: "",
  default_language: "ne",
  supported_languages: ["ne", "en"],
  contact_email: "",
  contact_phone: "",
  facebook: "",
  youtube: "",
  instagram: "",
  x: "",
  footer_copyright: "",
  footer_tagline: "",
  seo_title: "",
  seo_description: "",
};

export default function AdminSettingsPage() {
  const { user } = useAdminAuth();
  const [form, setForm] = useState<SettingsState>(DEFAULT_STATE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (user?.role !== "admin") {
      setLoading(false);
      return;
    }
    cmsSettingsService
      .get()
      .then((data) => {
        const social = (data.social_links as Record<string, string>) || {};
        const footer = (data.footer_info as Record<string, string>) || {};
        const seo = (data.seo_defaults as Record<string, string>) || {};
        setForm({
          site_name: String(data.site_name ?? DEFAULT_STATE.site_name),
          site_logo: String(data.site_logo ?? DEFAULT_STATE.site_logo),
          site_description: String(data.site_description ?? ""),
          default_language: data.default_language === "en" ? "en" : "ne",
          supported_languages: Array.isArray(data.supported_languages)
            ? (data.supported_languages as string[])
            : ["ne", "en"],
          contact_email: String(data.contact_email ?? ""),
          contact_phone: String(data.contact_phone ?? ""),
          facebook: String(social.facebook ?? ""),
          youtube: String(social.youtube ?? ""),
          instagram: String(social.instagram ?? ""),
          x: String(social.x ?? ""),
          footer_copyright: String(footer.copyright ?? ""),
          footer_tagline: String(footer.tagline ?? ""),
          seo_title: String(seo.title ?? ""),
          seo_description: String(seo.description ?? ""),
        });
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Failed to load settings.");
      })
      .finally(() => setLoading(false));
  }, [user?.role]);

  if (user?.role !== "admin") {
    return (
      <div>
        <PageHeader title="Website Settings" />
        <AlertBanner
          type="error"
          message="Administrator privileges are required to modify website settings."
        />
      </div>
    );
  }

  function toggleSupportedLang(code: "ne" | "en") {
    setForm((prev) => {
      const exists = prev.supported_languages.includes(code);
      if (exists && prev.supported_languages.length === 1) return prev;
      return {
        ...prev,
        supported_languages: exists
          ? prev.supported_languages.filter((l) => l !== code)
          : [...prev.supported_languages, code],
      };
    });
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);
    try {
      await cmsSettingsService.update({
        site_name: form.site_name.trim(),
        site_logo: form.site_logo.trim(),
        site_description: form.site_description.trim(),
        default_language: form.default_language,
        supported_languages: form.supported_languages,
        contact_email: form.contact_email.trim(),
        contact_phone: form.contact_phone.trim(),
        social_links: {
          facebook: form.facebook.trim(),
          youtube: form.youtube.trim(),
          instagram: form.instagram.trim(),
          x: form.x.trim(),
        },
        footer_info: {
          copyright: form.footer_copyright.trim(),
          tagline: form.footer_tagline.trim(),
        },
        seo_defaults: {
          title: form.seo_title.trim(),
          description: form.seo_description.trim(),
        },
      });
      setSuccess("Website settings saved to PostgreSQL.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Website Settings"
        description="Configure site identity, languages, contact details, social links, footer, and SEO defaults."
      />

      <div className="mb-4 space-y-2">
        {error && <AlertBanner type="error" message={error} />}
        {success && <AlertBanner type="success" message={success} />}
      </div>

      {loading ? (
        <div className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-8 text-center text-xs text-[#64748B]">
          Loading settings...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <section className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <h2 className="mb-3 border-b border-[#E2E8F0] pb-2 text-sm font-bold text-[#0F172A]">
              General Identity
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Website Name
                </label>
                <input
                  type="text"
                  value={form.site_name}
                  onChange={(e) => setForm({ ...form, site_name: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Website Logo URL
                </label>
                <input
                  type="text"
                  value={form.site_logo}
                  onChange={(e) => setForm({ ...form, site_logo: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Website Description
                </label>
                <textarea
                  rows={2}
                  value={form.site_description}
                  onChange={(e) => setForm({ ...form, site_description: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Default Language
                </label>
                <select
                  value={form.default_language}
                  onChange={(e) =>
                    setForm({ ...form, default_language: e.target.value as "ne" | "en" })
                  }
                  className="w-full rounded border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-1.5 text-sm text-[#0F172A]"
                >
                  <option value="ne">Nepali (ne)</option>
                  <option value="en">English (en)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Supported Languages
                </label>
                <div className="flex items-center gap-4 pt-1.5 text-xs text-[#0F172A]">
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.supported_languages.includes("ne")}
                      onChange={() => toggleSupportedLang("ne")}
                    />
                    Nepali (ne)
                  </label>
                  <label className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={form.supported_languages.includes("en")}
                      onChange={() => toggleSupportedLang("en")}
                    />
                    English (en)
                  </label>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <h2 className="mb-3 border-b border-[#E2E8F0] pb-2 text-sm font-bold text-[#0F172A]">
              Contact & Social Media
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={form.contact_email}
                  onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Contact Phone
                </label>
                <input
                  type="text"
                  value={form.contact_phone}
                  onChange={(e) => setForm({ ...form, contact_phone: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Facebook URL</label>
                <input
                  type="url"
                  value={form.facebook}
                  onChange={(e) => setForm({ ...form, facebook: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">YouTube URL</label>
                <input
                  type="url"
                  value={form.youtube}
                  onChange={(e) => setForm({ ...form, youtube: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Instagram URL</label>
                <input
                  type="url"
                  value={form.instagram}
                  onChange={(e) => setForm({ ...form, instagram: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">X / Twitter URL</label>
                <input
                  type="url"
                  value={form.x}
                  onChange={(e) => setForm({ ...form, x: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
            </div>
          </section>

          <section className="rounded border border-[#E2E8F0] bg-[#FFFFFF] p-4">
            <h2 className="mb-3 border-b border-[#E2E8F0] pb-2 text-sm font-bold text-[#0F172A]">
              Footer & SEO Defaults
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Footer Copyright
                </label>
                <input
                  type="text"
                  value={form.footer_copyright}
                  onChange={(e) => setForm({ ...form, footer_copyright: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Footer Tagline
                </label>
                <input
                  type="text"
                  value={form.footer_tagline}
                  onChange={(e) => setForm({ ...form, footer_tagline: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Default SEO Title
                </label>
                <input
                  type="text"
                  value={form.seo_title}
                  onChange={(e) => setForm({ ...form, seo_title: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-[#0F172A]">
                  Default SEO Description
                </label>
                <textarea
                  rows={2}
                  value={form.seo_description}
                  onChange={(e) => setForm({ ...form, seo_description: e.target.value })}
                  className="w-full rounded border border-[#E2E8F0] px-3 py-1.5 text-sm text-[#0F172A]"
                />
              </div>
            </div>
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded bg-[#0B4EA2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#083F85] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
