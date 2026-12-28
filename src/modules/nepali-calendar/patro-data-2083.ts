import { CalendarEventType } from "@prisma/client";

export type HolidayScope = "OFFICIAL_GOVT" | "COMMUNITY_REGIONAL" | "UNOFFICIAL_OBSERVANCE";

export interface PatroStaticEvent {
  id: string;
  bsYear: number;
  bsMonth: number;
  bsDay: number;
  titleNe: string;
  titleEn: string;
  descriptionNe: string;
  descriptionEn: string;
  eventType: CalendarEventType;
  isPublicHoliday: boolean;
  holidayScope: HolidayScope;
}

export interface MonthlySaitData {
  bsYear: number;
  bsMonth: number;
  bibaha: number[]; // Marriage auspicious BS days
  bratabandha: number[]; // Bratabandha auspicious BS days
  pasni: number[]; // Rice feeding auspicious BS days
  grihaPravesh: number[]; // Housewarming / auspicious start BS days
}

/**
 * Curated 2083 BS (2026-2027 AD) Nepal Rajpatra Official Government Holidays,
 * Regional/Community Holidays, and Major Observances/Festivals.
 */
export const PATRO_2083_EVENTS: readonly PatroStaticEvent[] = [
  // Baisakh (1)
  {
    id: "2083-1-1",
    bsYear: 2083,
    bsMonth: 1,
    bsDay: 1,
    titleNe: "नयाँ वर्ष २०८३ / बिस्केट जात्रा",
    titleEn: "Nepali New Year 2083 / Bisket Jatra",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-1-18",
    bsYear: 2083,
    bsMonth: 1,
    bsDay: 18,
    titleNe: "अन्तर्राष्ट्रिय श्रमिक दिवस / बुद्ध जयन्ती / उभौली पर्व",
    titleEn: "International Labour Day / Buddha Jayanti / Ubhauli Parwa",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },

  // Jestha (2)
  {
    id: "2083-2-15",
    bsYear: 2083,
    bsMonth: 2,
    bsDay: 15,
    titleNe: "गणतन्त्र दिवस",
    titleEn: "Republic Day (Ganatantra Diwas)",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },

  // Bhadra (5)
  {
    id: "2083-5-12",
    bsYear: 2083,
    bsMonth: 5,
    bsDay: 12,
    titleNe: "जनै पूर्णिमा / रक्षाबन्धन",
    titleEn: "Janai Purnima / Rakshya Bandhan",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-5-13",
    bsYear: 2083,
    bsMonth: 5,
    bsDay: 13,
    titleNe: "गाईजात्रा",
    titleEn: "Gai Jatra",
    descriptionNe: "काठमाडौं उपत्यका र नेवार समुदायका लागि क्षेत्रीय बिदा।",
    descriptionEn: "Regional/community holiday for Kathmandu Valley & Newar community.",
    eventType: CalendarEventType.FESTIVAL,
    isPublicHoliday: false,
    holidayScope: "COMMUNITY_REGIONAL",
  },
  {
    id: "2083-5-19",
    bsYear: 2083,
    bsMonth: 5,
    bsDay: 19,
    titleNe: "श्रीकृष्ण जन्माष्टमी / गौरा पर्व",
    titleEn: "Shree Krishna Janmashtami / Gaura Parwa",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-5-29",
    bsYear: 2083,
    bsMonth: 5,
    bsDay: 29,
    titleNe: "हरितालिका (तीज) व्रत",
    titleEn: "Haritalika (Teej) Vrata",
    descriptionNe: "महिला कर्मचारीका लागि आधिकारिक बिदा।",
    descriptionEn: "Official holiday for women employees across Nepal.",
    eventType: CalendarEventType.FESTIVAL,
    isPublicHoliday: false,
    holidayScope: "COMMUNITY_REGIONAL",
  },

  // Ashwin (6)
  {
    id: "2083-6-3",
    bsYear: 2083,
    bsMonth: 6,
    bsDay: 3,
    titleNe: "संविधान दिवस (राष्ट्रिय दिवस)",
    titleEn: "Constitution Day (National Day)",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-6-9",
    bsYear: 2083,
    bsMonth: 6,
    bsDay: 9,
    titleNe: "इन्द्रजात्रा",
    titleEn: "Indra Jatra",
    descriptionNe: "काठमाडौं उपत्यकाका लागि क्षेत्रीय सार्वजनिक बिदा।",
    descriptionEn: "Regional holiday for Kathmandu Valley.",
    eventType: CalendarEventType.FESTIVAL,
    isPublicHoliday: false,
    holidayScope: "COMMUNITY_REGIONAL",
  },
  {
    id: "2083-6-18",
    bsYear: 2083,
    bsMonth: 6,
    bsDay: 18,
    titleNe: "जितिया पर्व",
    titleEn: "Jitiya Parwa",
    descriptionNe: "जितिया पर्व मनाउने महिलाहरूका लागि बिदा।",
    descriptionEn: "Community holiday for women observing Jitiya.",
    eventType: CalendarEventType.FESTIVAL,
    isPublicHoliday: false,
    holidayScope: "COMMUNITY_REGIONAL",
  },
  {
    id: "2083-6-25",
    bsYear: 2083,
    bsMonth: 6,
    bsDay: 25,
    titleNe: "घटस्थापना (दशैं आरम्भ)",
    titleEn: "Ghatasthapana (Start of Dashain)",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-6-31",
    bsYear: 2083,
    bsMonth: 6,
    bsDay: 31,
    titleNe: "फूलपाती (दशैं बिदा सुरु)",
    titleEn: "Fulpati (Dashain Holiday Begins)",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },

  // Kartik (7)
  {
    id: "2083-7-4",
    bsYear: 2083,
    bsMonth: 7,
    bsDay: 4,
    titleNe: "विजया दशमी (टीका)",
    titleEn: "Vijaya Dashami (Dashain Tika)",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा (आश्विन ३१ – कार्तिक ६)।",
    descriptionEn: "Nationwide Nepal Government Dashain public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-7-22",
    bsYear: 2083,
    bsMonth: 7,
    bsDay: 22,
    titleNe: "लक्ष्मी पूजा (तिहार बिदा)",
    titleEn: "Laxmi Puja (Tihar Holidays)",
    descriptionNe: "कार्तिक २२ देखि २६ सम्म देशव्यापी तिहार सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Tihar public holidays (Kartik 22–26).",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-7-25",
    bsYear: 2083,
    bsMonth: 7,
    bsDay: 25,
    titleNe: "फाल्गुनन्द जयन्ती",
    titleEn: "Falgunand Jayanti",
    descriptionNe: "किराँत धर्मावलम्बीहरूका लागि सामुदायिक बिदा।",
    descriptionEn: "Community holiday for Kirat followers.",
    eventType: CalendarEventType.FESTIVAL,
    isPublicHoliday: false,
    holidayScope: "COMMUNITY_REGIONAL",
  },
  {
    id: "2083-7-26",
    bsYear: 2083,
    bsMonth: 7,
    bsDay: 26,
    titleNe: "भाइटीका / किजा पूजा",
    titleEn: "Bhai Tika / Kija Puja",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-7-29",
    bsYear: 2083,
    bsMonth: 7,
    bsDay: 29,
    titleNe: "छठ पर्व",
    titleEn: "Chhath Parwa",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },

  // Mangsir (8)
  {
    id: "2083-8-17",
    bsYear: 2083,
    bsMonth: 8,
    bsDay: 17,
    titleNe: "अन्तर्राष्ट्रिय अपाङ्गता दिवस",
    titleEn: "International Day of Persons with Disabilities",
    descriptionNe: "अपाङ्गता भएका कर्मचारीका लागि विशेष बिदा।",
    descriptionEn: "Designated holiday for employees with disabilities.",
    eventType: CalendarEventType.OBSERVANCE,
    isPublicHoliday: false,
    holidayScope: "COMMUNITY_REGIONAL",
  },

  // Poush (9)
  {
    id: "2083-9-5",
    bsYear: 2083,
    bsMonth: 9,
    bsDay: 5,
    titleNe: "मोक्षदा एकादशी व्रत / गीता जयन्ती",
    titleEn: "Mokshyada Ekadashi Vrata / Gita Jayanti",
    descriptionNe: "धार्मिक पर्व तथा व्रत (अनौपचारिक दिवस)।",
    descriptionEn: "Religious observance and fasting day (non-holiday).",
    eventType: CalendarEventType.OBSERVANCE,
    isPublicHoliday: false,
    holidayScope: "UNOFFICIAL_OBSERVANCE",
  },
  {
    id: "2083-9-9",
    bsYear: 2083,
    bsMonth: 9,
    bsDay: 9,
    titleNe: "योमरी पुन्ही / उधौली पर्व / धान्य पूर्णिमा / ज्यापु दिवस",
    titleEn: "Yomari Punhi / Udhauli Parwa / Dhanya Purnima",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-9-10",
    bsYear: 2083,
    bsMonth: 9,
    bsDay: 10,
    titleNe: "क्रिसमस डे",
    titleEn: "Christmas Day",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-9-15",
    bsYear: 2083,
    bsMonth: 9,
    bsDay: 15,
    titleNe: "तमु ल्होसार",
    titleEn: "Tamu Lhosar",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-9-19",
    bsYear: 2083,
    bsMonth: 9,
    bsDay: 19,
    titleNe: "सफला एकादशी व्रत",
    titleEn: "Saphala Ekadashi Vrata",
    descriptionNe: "धार्मिक व्रत तथा पूजा पर्व (अनौपचारिक)।",
    descriptionEn: "Traditional Ekadashi fasting observance (non-holiday).",
    eventType: CalendarEventType.OBSERVANCE,
    isPublicHoliday: false,
    holidayScope: "UNOFFICIAL_OBSERVANCE",
  },
  {
    id: "2083-9-27",
    bsYear: 2083,
    bsMonth: 9,
    bsDay: 27,
    titleNe: "पृथ्वी जयन्ती / राष्ट्रिय एकता दिवस",
    titleEn: "Prithvi Jayanti / National Unity Day",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },

  // Magh (10)
  {
    id: "2083-10-1",
    bsYear: 2083,
    bsMonth: 10,
    bsDay: 1,
    titleNe: "माघे संक्रान्ति / माघी पर्व / घ्यू–चाकु संल्हू",
    titleEn: "Maghe Sankranti / Maghi Parwa",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-10-8",
    bsYear: 2083,
    bsMonth: 10,
    bsDay: 8,
    titleNe: "श्री स्वस्थानी व्रत आरम्भ / माघ स्नान सुरु",
    titleEn: "Shree Swasthani Vrata Aarambha",
    descriptionNe: "एकमहिने श्री स्वस्थानी व्रत तथा कथा आरम्भ (अनौपचारिक धार्मिक पर्व)।",
    descriptionEn: "Beginning of the month-long Swasthani fasting and recital.",
    eventType: CalendarEventType.OBSERVANCE,
    isPublicHoliday: false,
    holidayScope: "UNOFFICIAL_OBSERVANCE",
  },
  {
    id: "2083-10-16",
    bsYear: 2083,
    bsMonth: 10,
    bsDay: 16,
    titleNe: "शहीद दिवस",
    titleEn: "Martyrs' Day (Shahid Diwas)",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-10-19",
    bsYear: 2083,
    bsMonth: 10,
    bsDay: 19,
    titleNe: "षटतिला एकादशी व्रत",
    titleEn: "Shattila Ekadashi Vrata",
    descriptionNe: "धार्मिक व्रत तथा तिल दान पर्व (अनौपचारिक)।",
    descriptionEn: "Traditional Ekadashi observance (non-holiday).",
    eventType: CalendarEventType.OBSERVANCE,
    isPublicHoliday: false,
    holidayScope: "UNOFFICIAL_OBSERVANCE",
  },
  {
    id: "2083-10-24",
    bsYear: 2083,
    bsMonth: 10,
    bsDay: 24,
    titleNe: "सोनाम ल्होसार",
    titleEn: "Sonam Lhosar",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-10-28",
    bsYear: 2083,
    bsMonth: 10,
    bsDay: 28,
    titleNe: "वसन्त पञ्चमी / श्रीपञ्चमी / सरस्वती पूजा",
    titleEn: "Basanta Panchami / Saraswati Puja",
    descriptionNe: "शिक्षण संस्थाहरूका लागि विशेष बिदा तथा सरस्वती पूजा पर्व।",
    descriptionEn: "Holiday for educational institutions & Saraswati Puja.",
    eventType: CalendarEventType.FESTIVAL,
    isPublicHoliday: false,
    holidayScope: "COMMUNITY_REGIONAL",
  },

  // Falgun (11)
  {
    id: "2083-11-5",
    bsYear: 2083,
    bsMonth: 11,
    bsDay: 5,
    titleNe: "भीमा एकादशी व्रत",
    titleEn: "Bhima Ekadashi Vrata",
    descriptionNe: "धार्मिक व्रत दिवस (अनौपचारिक)।",
    descriptionEn: "Religious fasting observance (non-holiday).",
    eventType: CalendarEventType.OBSERVANCE,
    isPublicHoliday: false,
    holidayScope: "UNOFFICIAL_OBSERVANCE",
  },
  {
    id: "2083-11-7",
    bsYear: 2083,
    bsMonth: 11,
    bsDay: 7,
    titleNe: "राष्ट्रिय प्रजातन्त्र दिवस",
    titleEn: "National Democracy Day",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-11-8",
    bsYear: 2083,
    bsMonth: 11,
    bsDay: 8,
    titleNe: "श्री स्वस्थानी व्रत समाप्ति / सि पुन्ही",
    titleEn: "Shree Swasthani Vrata Samapti",
    descriptionNe: "माघ स्नान तथा स्वस्थानी व्रत समापन (अनौपचारिक पर्व)।",
    descriptionEn: "Conclusion of the Swasthani Vrata observance.",
    eventType: CalendarEventType.OBSERVANCE,
    isPublicHoliday: false,
    holidayScope: "UNOFFICIAL_OBSERVANCE",
  },
  {
    id: "2083-11-22",
    bsYear: 2083,
    bsMonth: 11,
    bsDay: 22,
    titleNe: "महाशिवरात्री / नेपाली सेना दिवस",
    titleEn: "Maha Shivaratri / Nepal Army Day",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-11-24",
    bsYear: 2083,
    bsMonth: 11,
    bsDay: 24,
    titleNe: "अन्तर्राष्ट्रिय महिला दिवस",
    titleEn: "International Women's Day",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
  {
    id: "2083-11-25",
    bsYear: 2083,
    bsMonth: 11,
    bsDay: 25,
    titleNe: "ग्याल्पो ल्होसार",
    titleEn: "Gyalpo Lhosar",
    descriptionNe: "नेपाल सरकारको देशव्यापी सार्वजनिक बिदा।",
    descriptionEn: "Nationwide Nepal Government public holiday.",
    eventType: CalendarEventType.PUBLIC_HOLIDAY,
    isPublicHoliday: true,
    holidayScope: "OFFICIAL_GOVT",
  },
];

/**
 * Curated Shubha Sait (auspicious ceremonial dates) for 2083 BS.
 */
export const PATRO_2083_SAIT: readonly MonthlySaitData[] = [
  { bsYear: 2083, bsMonth: 1, bibaha: [7, 8, 12, 14, 15, 21, 22], bratabandha: [8, 15, 22], pasni: [6, 15, 21], grihaPravesh: [8, 14, 22] },
  { bsYear: 2083, bsMonth: 2, bibaha: [4, 5, 10, 11, 18, 20], bratabandha: [5, 11, 18], pasni: [4, 11, 20], grihaPravesh: [5, 18] },
  { bsYear: 2083, bsMonth: 3, bibaha: [3, 6, 8, 12, 14], bratabandha: [6, 12], pasni: [3, 12], grihaPravesh: [6, 14] },
  { bsYear: 2083, bsMonth: 8, bibaha: [5, 6, 11, 12, 16, 19, 24, 25], bratabandha: [], pasni: [6, 12, 19], grihaPravesh: [6, 12, 24] },
  { bsYear: 2083, bsMonth: 9, bibaha: [], bratabandha: [], pasni: [1, 15], grihaPravesh: [15] },
  { bsYear: 2083, bsMonth: 10, bibaha: [4, 12, 15, 19, 20, 27], bratabandha: [25], pasni: [15, 25], grihaPravesh: [15, 25, 27] },
  { bsYear: 2083, bsMonth: 11, bibaha: [3, 4, 11, 12, 15, 16, 17, 18, 20, 25, 26, 30], bratabandha: [10, 13, 26], pasni: [7, 13, 26], grihaPravesh: [11, 18, 26] },
];

export const SURYA_RASHI_BY_BS_MONTH = [
  { ne: "मेष (सूर्य)", en: "Mesha (Aries)" },
  { ne: "वृष (सूर्य)", en: "Vrisha (Taurus)" },
  { ne: "मिथुन (सूर्य)", en: "Mithuna (Gemini)" },
  { ne: "कर्कट (सूर्य)", en: "Karkata (Cancer)" },
  { ne: "सिंह (सूर्य)", en: "Simha (Leo)" },
  { ne: "कन्या (सूर्य)", en: "Kanya (Virgo)" },
  { ne: "तुला (सूर्य)", en: "Tula (Libra)" },
  { ne: "वृश्चिक (सूर्य)", en: "Vrishchika (Scorpio)" },
  { ne: "धनु (सूर्य)", en: "Dhanu (Sagittarius)" },
  { ne: "मकर (सूर्य)", en: "Makara (Capricorn)" },
  { ne: "कुम्भ (सूर्य)", en: "Kumbha (Aquarius)" },
  { ne: "मीन (सूर्य)", en: "Meena (Pisces)" },
] as const;

export const CHANDRA_RASHI = [
  { ne: "मेष", en: "Mesha (Aries)" },
  { ne: "वृष", en: "Vrisha (Taurus)" },
  { ne: "मिथुन", en: "Mithuna (Gemini)" },
  { ne: "कर्कट", en: "Karkata (Cancer)" },
  { ne: "सिंह", en: "Simha (Leo)" },
  { ne: "कन्या", en: "Kanya (Virgo)" },
  { ne: "तुला", en: "Tula (Libra)" },
  { ne: "वृश्चिक", en: "Vrishchika (Scorpio)" },
  { ne: "धनु", en: "Dhanu (Sagittarius)" },
  { ne: "मकर", en: "Makara (Capricorn)" },
  { ne: "कुम्भ", en: "Kumbha (Aquarius)" },
  { ne: "मीन", en: "Meena (Pisces)" },
] as const;

const TITHI_NAMES_NE = [
  "प्रतिपदा",
  "द्वितीया",
  "तृतीया",
  "चतुर्थी",
  "पञ्चमी",
  "षष्ठी",
  "सप्तमी",
  "अष्टमी",
  "नवमी",
  "दशमी",
  "एकादशी",
  "द्वादशी",
  "त्रयोदशी",
  "चतुर्दशी",
  "पूर्णिमा",
  "प्रतिपदा",
  "द्वितीया",
  "तृतीया",
  "चतुर्थी",
  "पञ्चमी",
  "षष्ठी",
  "सप्तमी",
  "अष्टमी",
  "नवमी",
  "दशमी",
  "एकादशी",
  "द्वादशी",
  "त्रयोदशी",
  "चतुर्दशी",
  "औंसी",
] as const;

const TITHI_NAMES_EN = [
  "Pratipada",
  "Dwitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dwadashi",
  "Trayodashi",
  "Chaturdashi",
  "Purnima",
  "Pratipada",
  "Dwitiya",
  "Tritiya",
  "Chaturthi",
  "Panchami",
  "Shashthi",
  "Saptami",
  "Ashtami",
  "Navami",
  "Dashami",
  "Ekadashi",
  "Dwadashi",
  "Trayodashi",
  "Chaturdashi",
  "Aunsi (New Moon)",
] as const;

const GRAHA_RULER_BY_WEEKDAY = [
  { ne: "सूर्य ग्रह", en: "Surya (Sun)" },
  { ne: "चन्द्र ग्रह", en: "Chandra (Moon)" },
  { ne: "मङ्गल ग्रह", en: "Mangal (Mars)" },
  { ne: "बुध ग्रह", en: "Budha (Mercury)" },
  { ne: "बृहस्पति ग्रह", en: "Brihaspati (Jupiter)" },
  { ne: "शुक्र ग्रह", en: "Shukra (Venus)" },
  { ne: "शनि ग्रह", en: "Shani (Saturn)" },
] as const;

export interface DailyPanchangaInfo {
  pakshaNe: string;
  pakshaEn: string;
  isShukla: boolean;
  tithiNe: string;
  tithiEn: string;
  suryaRashiNe: string;
  suryaRashiEn: string;
  chandraRashiNe: string;
  chandraRashiEn: string;
  grahaNe: string;
  grahaEn: string;
  sunrise: string;
  sunset: string;
}

// Known astronomical New Moon epoch: Dec 9, 2026 00:52 UTC (synodic month = 29.530588853 days)
const SYNODIC_MONTH = 29.530588853;
const NEW_MOON_EPOCH_MS = Date.UTC(2026, 11, 9, 0, 52, 0);

// Approximate Kathmandu seasonal sunrise/sunset by BS month (1-12)
const KATHMANDU_SUN_TIMES: ReadonlyArray<{ rise: string; set: string }> = [
  { rise: "05:38", set: "18:32" }, // Baisakh
  { rise: "05:14", set: "18:52" }, // Jestha
  { rise: "05:11", set: "19:02" }, // Ashadh
  { rise: "05:24", set: "18:55" }, // Shrawan
  { rise: "05:42", set: "18:28" }, // Bhadra
  { rise: "05:56", set: "17:52" }, // Ashwin
  { rise: "06:14", set: "17:20" }, // Kartik
  { rise: "06:36", set: "17:09" }, // Mangsir
  { rise: "06:54", set: "17:18" }, // Poush
  { rise: "06:52", set: "17:41" }, // Magh
  { rise: "06:30", set: "18:03" }, // Falgun
  { rise: "06:02", set: "18:19" }, // Chaitra
];

export function computeDailyPanchanga(adDate: Date, bsMonth: number): DailyPanchangaInfo {
  const daysSinceNewMoon = (adDate.getTime() - NEW_MOON_EPOCH_MS) / 86_400_000;
  const lunarAge = ((daysSinceNewMoon % SYNODIC_MONTH) + SYNODIC_MONTH) % SYNODIC_MONTH;
  const tithiIndex = Math.min(29, Math.floor((lunarAge / SYNODIC_MONTH) * 30));
  const isShukla = tithiIndex < 15;

  const surya = SURYA_RASHI_BY_BS_MONTH[(bsMonth - 1 + 12) % 12] ?? SURYA_RASHI_BY_BS_MONTH[0];
  // Moon traverses 12 rashis in ~27.32166 days (sidereal month)
  const siderealCycle = (((daysSinceNewMoon / 27.321661) % 1) + 1) % 1;
  const chandraIdx = Math.min(11, Math.floor(siderealCycle * 12));
  const chandra = CHANDRA_RASHI[chandraIdx] ?? CHANDRA_RASHI[0];
  const graha = GRAHA_RULER_BY_WEEKDAY[adDate.getDay()] ?? GRAHA_RULER_BY_WEEKDAY[0];
  const sun = KATHMANDU_SUN_TIMES[(bsMonth - 1 + 12) % 12] ?? KATHMANDU_SUN_TIMES[0]!;

  return {
    pakshaNe: isShukla ? "शुक्ल पक्ष" : "कृष्ण पक्ष",
    pakshaEn: isShukla ? "Shukla Paksha" : "Krishna Paksha",
    isShukla,
    tithiNe: TITHI_NAMES_NE[tithiIndex] ?? "प्रतिपदा",
    tithiEn: TITHI_NAMES_EN[tithiIndex] ?? "Pratipada",
    suryaRashiNe: surya.ne,
    suryaRashiEn: surya.en,
    chandraRashiNe: chandra.ne,
    chandraRashiEn: chandra.en,
    grahaNe: graha.ne,
    grahaEn: graha.en,
    sunrise: sun.rise,
    sunset: sun.set,
  };
}

export function getMonthlySait(bsYear: number, bsMonth: number): MonthlySaitData {
  return (
    PATRO_2083_SAIT.find((s) => s.bsYear === bsYear && s.bsMonth === bsMonth) ?? {
      bsYear,
      bsMonth,
      bibaha: [],
      bratabandha: [],
      pasni: [],
      grihaPravesh: [],
    }
  );
}
