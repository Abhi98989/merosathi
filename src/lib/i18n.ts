import { Language } from "@prisma/client";

export type Locale = "ne" | "en";

export const SUPPORTED_LOCALES: readonly Locale[] = ["ne", "en"] as const;
export const DEFAULT_LOCALE: Locale = "ne";

export function isValidLocale(value: string): value is Locale {
  return value === "ne" || value === "en";
}

export function localeToLanguage(locale: Locale): Language {
  return locale === "ne" ? Language.NE : Language.EN;
}

export function languageToLocale(language: Language): Locale {
  return language === Language.NE ? "ne" : "en";
}

const NEPALI_DIGITS = ["०", "१", "२", "३", "४", "५", "६", "७", "८", "९"];

export function toNepaliDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => NEPALI_DIGITS[Number(d)] ?? d);
}

export function formatNumberForLocale(value: number | string, locale: Locale): string {
  return locale === "ne" ? toNepaliDigits(value) : String(value);
}

export const UI_STRINGS = {
  ne: {
    siteName: "मेरो डिजिटल साथी",
    tagline: "सबैका लागि, एकै डिजिटल साथी",
    home: "गृहपृष्ठ",
    categories: "विधाहरू",
    weather: "मौसम",
    patro: "नेपाली पात्रो",
    search: "खोज्नुहोस्",
    searchPlaceholder: "लेख, विषय वा जानकारी खोज्नुहोस्...",
    featured: "विशेष लेख",
    latest: "ताजा लेखहरू",
    readMore: "थप पढ्नुहोस्",
    readingTime: "मिनेट पढाइ",
    publishedOn: "प्रकाशित मिति",
    updatedOn: "अद्यावधिक",
    byAuthor: "लेखक",
    relatedArticles: "सम्बन्धित लेखहरू",
    allDistrictsWeather: "७७ जिल्लाको मौसम",
    selectDistrict: "जिल्ला छान्नुहोस्",
    humidity: "आर्द्रता",
    wind: "हावाको गति",
    feelsLike: "अनुभूति",
    todayPatro: "आजको पात्रो",
    upcomingEvents: "आगामी चाडपर्व र बिदा",
    noArticles: "यस खण्डमा हाल कुनै प्रकाशित लेख छैन।",
    noResults: "तपाईंको खोजीसँग मिल्ने कुनै लेख फेला परेन।",
    previous: "अघिल्लो",
    next: "अर्को",
    page: "पृष्ठ",
    switchLanguage: "English",
    lightMode: "लाइट थिम",
    darkMode: "डार्क थिम",
    footerNote: "नेपालको शिक्षा, यात्रा, स्वास्थ्य, पर्यटन र उपयोगी डिजिटल सूचनाको विश्वसनीय स्रोत।",
    copyright: "मेरो डिजिटल साथी। सर्वाधिकार सुरक्षित।",
    videos: "सम्बन्धित भिडियो",
    gallery: "फोटो ग्यालरी",
  },
  en: {
    siteName: "Mero Digital Sathi",
    tagline: "Nepal's Trusted Bilingual Digital Information Platform",
    home: "Home",
    categories: "Categories",
    weather: "Weather",
    patro: "Nepali Patro",
    search: "Search",
    searchPlaceholder: "Search articles, guides, or topics...",
    featured: "Featured",
    latest: "Latest Articles",
    readMore: "Read more",
    readingTime: "min read",
    publishedOn: "Published",
    updatedOn: "Updated",
    byAuthor: "By",
    relatedArticles: "Related Articles",
    allDistrictsWeather: "77-District Weather",
    selectDistrict: "Select district",
    humidity: "Humidity",
    wind: "Wind",
    feelsLike: "Feels like",
    todayPatro: "Today's Patro",
    upcomingEvents: "Upcoming Festivals & Holidays",
    noArticles: "No published articles in this section yet.",
    noResults: "No articles matched your search query.",
    previous: "Previous",
    next: "Next",
    page: "Page",
    switchLanguage: "नेपाली",
    lightMode: "Light theme",
    darkMode: "Dark theme",
    footerNote: "A trusted bilingual platform for education, travel, health, tourism, and useful information in Nepal.",
    copyright: "Mero Digital Sathi. All rights reserved.",
    videos: "Related Videos",
    gallery: "Photo Gallery",
  },
} as const;

export function getUiStrings(locale: Locale) {
  return UI_STRINGS[locale];
}
