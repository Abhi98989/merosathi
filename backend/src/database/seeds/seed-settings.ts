import { closeDatabasePool, query } from "../../config/database";

const DEFAULT_SETTINGS: Array<{ key: string; value: unknown }> = [
  { key: "site_name", value: { en: "Mero Digital Sathi", ne: "मेरो डिजिटल साथी" } },
  { key: "site_logo", value: { url: "/brand/logo.png" } },
  {
    key: "site_description",
    value: {
      en: "Nepal's trusted bilingual digital information platform.",
      ne: "नेपालको भरपर्दो द्विभाषी डिजिटल सूचना प्लेटफर्म।",
    },
  },
  { key: "default_language", value: { code: "ne" } },
  { key: "supported_languages", value: { codes: ["en", "ne"] } },
  { key: "contact_email", value: { email: "info@merodigitalsathi.com" } },
  {
    key: "social_links",
    value: {
      facebook: "https://facebook.com/merodigitalsathi",
      instagram: "https://instagram.com/merodigitalsathi",
      whatsapp: "https://wa.me/9779856012911",
      youtube: "https://youtube.com/@merodigitalsathi",
    },
  },
  {
    key: "footer_info",
    value: {
      copyright_en: "Mero Digital Sathi. All rights reserved.",
      copyright_ne: "मेरो डिजिटल साथी। सर्वाधिकार सुरक्षित।",
    },
  },
  {
    key: "seo_defaults",
    value: {
      title_suffix: "Mero Digital Sathi",
      default_meta_description: "Guides on education, travel, health, tourism, and Nepal utilities.",
    },
  },
];

async function seedSettings() {
  for (const s of DEFAULT_SETTINGS) {
    await query(
      `INSERT INTO settings (setting_key, setting_value)
       VALUES ($1, $2::jsonb)
       ON CONFLICT (setting_key) DO NOTHING`,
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
