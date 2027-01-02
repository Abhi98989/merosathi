import { closeDatabasePool, query } from "../../config/database";

const DEFAULT_SETTINGS: Array<{ key: string; value: unknown }> = [
  { key: "site_name", value: "Mero Digital Sathi" },
  { key: "site_logo", value: "/brand/logo.png" },
  {
    key: "site_description",
    value: "Nepal's trusted bilingual Nepali & English digital information platform.",
  },
  { key: "default_language", value: "ne" },
  { key: "supported_languages", value: ["ne", "en"] },
  { key: "contact_email", value: "info@merodigitalsathi.com" },
  { key: "contact_phone", value: "+977-9856012911" },
  {
    key: "social_links",
    value: {
      facebook: "https://facebook.com/merodigitalsathi",
      youtube: "https://youtube.com/@merodigitalsathi",
      instagram: "https://instagram.com/merodigitalsathi",
      x: "",
    },
  },
  {
    key: "footer_info",
    value: {
      copyright: "Mero Digital Sathi. All rights reserved.",
      tagline: "सबैका लागि, एउटै डिजिटल साथी",
    },
  },
  {
    key: "seo_defaults",
    value: {
      title: "Mero Digital Sathi — Bilingual Nepal Guides, Patro & Weather",
      description:
        "Trusted Nepali and English articles on education, travel, health, tourism, 77-district weather, and verified Nepali Patro.",
    },
  },
];

async function seedSettings() {
  for (const s of DEFAULT_SETTINGS) {
    await query(
      `INSERT INTO settings (setting_key, setting_value)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (setting_key) DO UPDATE
         SET setting_value = EXCLUDED.setting_value
         WHERE jsonb_typeof(settings.setting_value) = 'object'
           AND (
             settings.setting_value ? 'en'
             OR settings.setting_value ? 'url'
             OR settings.setting_value ? 'code'
             OR settings.setting_value ? 'email'
             OR settings.setting_value ? 'copyright_en'
             OR settings.setting_value ? 'title_suffix'
           )`,
      [s.key, JSON.stringify(s.value)]
    );
  }
  console.log(`Seeded ${DEFAULT_SETTINGS.length} website settings.`);
}

seedSettings()
  .catch((err) => {
    console.error("Settings seed failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabasePool();
  });
