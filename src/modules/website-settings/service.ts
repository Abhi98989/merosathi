import { Language } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { isDatabaseConfigured } from "@/lib/env";
import { AuthenticatedUser } from "@/modules/auth/permissions";
import { recordAuditLog } from "@/modules/audit-logs/service";

export const websiteSettingsUpdateSchema = z.object({
  siteNameNe: z.string().trim().min(1).max(120),
  siteNameEn: z.string().trim().min(1).max(120),
  taglineNe: z.string().trim().min(1).max(240),
  taglineEn: z.string().trim().min(1).max(240),
  descriptionNe: z.string().trim().max(500).optional().nullable(),
  descriptionEn: z.string().trim().max(500).optional().nullable(),
  logoUrl: z.string().trim().max(300).optional().nullable(),
  contactEmail: z.string().email().optional().nullable().or(z.literal("")),
  contactPhone: z.string().trim().max(40).optional().nullable(),
  addressNe: z.string().trim().max(200).optional().nullable(),
  addressEn: z.string().trim().max(200).optional().nullable(),
  defaultWeatherDistrict: z.string().trim().min(1).max(60),
  weatherCacheTtlMinutes: z.coerce.number().int().min(5).max(1440),
  defaultLanguage: z.nativeEnum(Language).default(Language.NE),
});

export type WebsiteSettingsUpdateInput = z.infer<typeof websiteSettingsUpdateSchema>;

export const DEFAULT_WEBSITE_SETTINGS = {
  id: "default",
  siteNameNe: "मेरो डिजिटल साथी",
  siteNameEn: "Mero Digital Sathi",
  taglineNe: "सबैका लागि, एकै डिजिटल साथी",
  taglineEn: "One Digital Companion for Everyone in Nepal",
  descriptionNe: "शिक्षा, यात्रा, स्वास्थ्य, पर्यटन र नेपाल सम्बन्धी उपयोगी जानकारी एकै ठाउँमा।",
  descriptionEn:
    "Trusted bilingual guides on education, travel, health, tourism, and useful information across Nepal.",
  logoUrl: "/brand/logo.png",
  faviconUrl: "/brand/icon-192.png",
  contactEmail: "info@merodigitalsathi.com",
  contactPhone: null,
  addressNe: "काठमाडौं, नेपाल",
  addressEn: "Kathmandu, Nepal",
  socialLinks: null,
  defaultWeatherDistrict: "kathmandu",
  weatherCacheTtlMinutes: 30,
  weatherProvider: "open-meteo",
  defaultLanguage: Language.NE,
};

export async function getWebsiteSettings() {
  if (!isDatabaseConfigured()) return DEFAULT_WEBSITE_SETTINGS;
  try {
    const settings = await prisma.websiteSettings.findUnique({ where: { id: "default" } });
    return settings ?? DEFAULT_WEBSITE_SETTINGS;
  } catch {
    return DEFAULT_WEBSITE_SETTINGS;
  }
}

export async function updateWebsiteSettings(
  input: WebsiteSettingsUpdateInput,
  actor: AuthenticatedUser
) {
  const updated = await prisma.websiteSettings.upsert({
    where: { id: "default" },
    update: {
      ...input,
      contactEmail: input.contactEmail || null,
      logoUrl: input.logoUrl || null,
    },
    create: {
      id: "default",
      ...input,
      contactEmail: input.contactEmail || null,
      logoUrl: input.logoUrl || null,
    },
  });

  await recordAuditLog({
    userId: actor.id,
    action: "settings.update",
    entityType: "WebsiteSettings",
    entityId: "default",
  });

  return updated;
}
