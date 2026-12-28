import { ArticleStatus, Language } from "@prisma/client";

const NOW = new Date("2026-12-27T08:00:00Z");

export const STATIC_CATEGORIES = [
  {
    id: "cat-edu",
    parentId: null,
    sortOrder: 1,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
    _count: { articles: 4 },
    translations: [
      {
        id: "cat-edu-ne",
        categoryId: "cat-edu",
        language: Language.NE,
        name: "शिक्षा",
        slug: "siksha",
        description: "नेपालको शिक्षा, परीक्षा, छात्रवृत्ति र सिकाइ सम्बन्धी उपयोगी जानकारी।",
        seoTitle: null,
        seoDescription: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
      {
        id: "cat-edu-en",
        categoryId: "cat-edu",
        language: Language.EN,
        name: "Education",
        slug: "education",
        description: "Guides on exams, scholarships, universities, and learning in Nepal.",
        seoTitle: null,
        seoDescription: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
  },
  {
    id: "cat-travel",
    parentId: null,
    sortOrder: 2,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
    _count: { articles: 4 },
    translations: [
      {
        id: "cat-travel-ne",
        categoryId: "cat-travel",
        language: Language.NE,
        name: "यात्रा",
        slug: "yatra",
        description: "नेपालका गन्तव्य, यातायात, मार्गदर्शिका र यात्रा टिप्स।",
        seoTitle: null,
        seoDescription: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
      {
        id: "cat-travel-en",
        categoryId: "cat-travel",
        language: Language.EN,
        name: "Travel",
        slug: "travel",
        description: "Destinations, routes, transport updates, and travel guides across Nepal.",
        seoTitle: null,
        seoDescription: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
  },
  {
    id: "cat-health",
    parentId: null,
    sortOrder: 3,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
    _count: { articles: 4 },
    translations: [
      {
        id: "cat-health-ne",
        categoryId: "cat-health",
        language: Language.NE,
        name: "स्वास्थ्य",
        slug: "swasthya",
        description: "विश्वसनीय स्वास्थ्य सचेतना, पोषण र जीवनशैली सम्बन्धी लेखहरू।",
        seoTitle: null,
        seoDescription: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
      {
        id: "cat-health-en",
        categoryId: "cat-health",
        language: Language.EN,
        name: "Health",
        slug: "health",
        description: "Practical health awareness, wellness, and medical information.",
        seoTitle: null,
        seoDescription: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
  },
  {
    id: "cat-tourism",
    parentId: null,
    sortOrder: 4,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
    _count: { articles: 4 },
    translations: [
      {
        id: "cat-tourism-ne",
        categoryId: "cat-tourism",
        language: Language.NE,
        name: "पर्यटन",
        slug: "paryatan",
        description: "हिमाल, पदयात्रा, सम्पदा र नेपालको पर्यटन प्रवर्द्धन।",
        seoTitle: null,
        seoDescription: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
      {
        id: "cat-tourism-en",
        categoryId: "cat-tourism",
        language: Language.EN,
        name: "Tourism",
        slug: "tourism",
        description: "Trekking, heritage sites, culture, and tourism insights in Nepal.",
        seoTitle: null,
        seoDescription: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
  },
  {
    id: "cat-info",
    parentId: null,
    sortOrder: 5,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
    _count: { articles: 4 },
    translations: [
      {
        id: "cat-info-ne",
        categoryId: "cat-info",
        language: Language.NE,
        name: "नेपाल जानकारी",
        slug: "nepal-jankari",
        description: "नागरिक सेवा, प्रविधि, सरकारी प्रक्रिया र दैनिक उपयोगी सूचना।",
        seoTitle: null,
        seoDescription: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
      {
        id: "cat-info-en",
        categoryId: "cat-info",
        language: Language.EN,
        name: "Nepal Info",
        slug: "nepal-info",
        description: "Public services, digital guides, civic information, and useful Nepal resources.",
        seoTitle: null,
        seoDescription: null,
        createdAt: NOW,
        updatedAt: NOW,
      },
    ],
  },
];

export const STATIC_AUTHORS = [
  {
    id: "author-desk",
    slug: "mero-digital-sathi-desk",
    nameNe: "मेरो डिजिटल साथी डेस्क",
    nameEn: "Mero Digital Sathi Desk",
    roleNe: "सम्पादकीय टोली",
    roleEn: "Editorial Team",
    bioNe: "शिक्षा, स्वास्थ्य, यात्रा, पर्यटन र नागरिक सूचनामा केन्द्रित विश्वसनीय सम्पादकीय टोली।",
    bioEn: "Dedicated editorial team researching education, health, travel, tourism, and civic guides across Nepal.",
    email: "editorial@merodigitalsathi.com",
    avatarMediaId: null,
    avatarMedia: null,
    socialLinks: null,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "author-sandesh",
    slug: "sandesh-adhikari",
    nameNe: "सन्देश अधिकारी",
    nameEn: "Sandesh Adhikari",
    roleNe: "शिक्षा तथा प्रविधि लेखक",
    roleEn: "Education & Digital Writer",
    bioNe: "नेपालको शिक्षा प्रणाली, डिजिटल सेवा र प्रविधि साक्षरताका विषयमा अनुसन्धानात्मक लेखहरू लेख्छन्।",
    bioEn: "Writes practical guides on Nepali higher education, scholarships, and public digital tools.",
    email: "sandesh@merodigitalsathi.com",
    avatarMediaId: null,
    avatarMedia: null,
    socialLinks: null,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
  {
    id: "author-pratima",
    slug: "dr-pratima-gurung",
    nameNe: "डा. प्रतिमा गुरुङ",
    nameEn: "Dr. Pratima Gurung",
    roleNe: "जनस्वास्थ्य सल्लाहकार",
    roleEn: "Public Health Contributor",
    bioNe: "सामुदायिक स्वास्थ्य, पोषण र मौसमी रोग रोकथामका विषयमा सरल र प्रमाणित जानकारी प्रस्तुत गर्छिन्।",
    bioEn: "Focuses on preventive family health, seasonal care, and accessible nutrition guidance in Nepal.",
    email: "health@merodigitalsathi.com",
    avatarMediaId: null,
    avatarMedia: null,
    socialLinks: null,
    isActive: true,
    createdAt: NOW,
    updatedAt: NOW,
  },
];

export const STATIC_AUTHOR = STATIC_AUTHORS[0]!;

const IMG = {
  himalaya: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=80",
  study: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80",
  classroom: "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=80",
  students: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80",
  health: "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?auto=format&fit=crop&w=1200&q=80",
  clinic: "https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&w=1200&q=80",
  nutrition: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=1200&q=80",
  pokhara: "https://images.unsplash.com/photo-1585016495481-91613a3ab1bc?auto=format&fit=crop&w=1200&q=80",
  peaks: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=80",
  alpine: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1200&q=80",
  mapTravel: "https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?auto=format&fit=crop&w=1200&q=80",
  digital: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
  office: "https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=80",
};

interface PostSeed {
  id: string;
  catIndex: number;
  authorIndex: number;
  isFeatured?: boolean;
  daysAgo: number;
  imageUrl: string;
  readMin: number;
  video?: { videoId: string; titleNe: string; titleEn: string };
  ne: { title: string; slug: string; excerpt: string; content: string };
  en: { title: string; slug: string; excerpt: string; content: string };
}

const POST_SEEDS: PostSeed[] = [
  // ==================== TOURISM (4) ====================
  {
    id: "art-tourism-1",
    catIndex: 3,
    authorIndex: 0,
    isFeatured: true,
    daysAgo: 1,
    imageUrl: IMG.himalaya,
    readMin: 5,
    video: {
      videoId: "fLexgOxsZu0",
      titleNe: "नेपालको हिमाली पर्यटन र पदयात्राको दृश्य झलक",
      titleEn: "Scenic highlights of Nepal's Himalayan trails",
    },
    ne: {
      title: "नेपाल भ्रमण २०२६: मुस्ताङदेखि रारासम्म घुम्नैपर्ने ७ उत्कृष्ट गन्तव्य",
      slug: "nepal-bhraman-2026-mustang-rara-7-gantabya",
      excerpt: "मौसम, यातायात, अनुमानित खर्च र उपयुक्त समयसहित नेपालका सातै प्रदेशका प्रमुख पर्यटकीय गन्तव्यहरूको पूर्ण मार्गदर्शन।",
      content:
        "<p>नेपाल प्राकृतिक सौन्दर्य, सांस्कृतिक विविधता र हिमाली पदयात्राका लागि विश्वभर परिचित छ। आन्तरिक तथा बाह्य पर्यटकका लागि यात्रा योजना सहज बनाउन यो विस्तृत मार्गदर्शिका तयार पारिएको छ।</p><h2>घुम्नैपर्ने प्रमुख गन्तव्यहरू</h2><ul><li><strong>मुस्ताङ (गण्डकी):</strong> लोमान्थाङ, कागबेनी, मार्फा र मुक्तिनाथ क्षेत्रको अनुपम भूगोल।</li><li><strong>रारा ताल (कर्णाली):</strong> नेपालको सबैभन्दा ठूलो र कञ्चन हिमाली ताल।</li><li><strong>इलाम (कोशी):</strong> चिया बगान, श्रीअन्तु र सूर्योदयको मनमोहक दृश्य।</li><li><strong>खप्तड (सुदूरपश्चिम):</strong> विशाल पाटन, जैविक विविधता र शान्त आध्यात्मिक वातावरण।</li></ul><blockquote>यात्रा सुरु गर्नुअघि सम्बन्धित जिल्लाको अद्यावधिक मौसम र सडक अवस्था जाँच गर्नु सुरक्षित यात्राको पहिलो नियम हो।</blockquote><p>तपाईंले यसै वेबसाइटको ७७ जिल्लाको मौसम नक्साबाट हरेक गन्तव्यको तापक्रम र अवस्था हेर्न सक्नुहुन्छ।</p>",
    },
    en: {
      title: "Visit Nepal 2026: 7 Essential Destinations from Mustang to Rara Lake",
      slug: "visit-nepal-2026-7-essential-destinations-mustang-to-rara",
      excerpt: "A complete guide to seasons, road access, permits, budgets, and weather checks across Nepal's top destinations.",
      content:
        "<p>From the trans-Himalayan valleys of Mustang to the serene alpine waters of Rara Lake, Nepal packs extraordinary geographical and cultural diversity into compact travel corridors.</p><h2>Top Destinations to Plan</h2><ul><li><strong>Mustang (Gandaki):</strong> Lo Manthang, Kagbeni, Marpha apple orchards, and Muktinath.</li><li><strong>Rara Lake (Karnali):</strong> Nepal's largest freshwater alpine lake inside Rara National Park.</li><li><strong>Ilam (Koshi):</strong> Rolling tea estates, Shree Antu sunrise views, and cool eastern hills.</li><li><strong>Khaptad (Sudurpashchim):</strong> High-altitude meadows, pine forests, and tranquil heritage trails.</li></ul><blockquote>Checking live district weather and local festival dates before departure prevents sudden mountain itinerary delays.</blockquote><p>Use our 77-district Nepal Weather Map and Nepali Patro to time your journey smoothly.</p>",
    },
  },
  {
    id: "art-tourism-2",
    catIndex: 3,
    authorIndex: 1,
    daysAgo: 3,
    imageUrl: IMG.peaks,
    readMin: 4,
    ne: {
      title: "अन्नपूर्ण र सगरमाथा आधार शिविर पदयात्रा: अनुमति, खर्च र तयारी गाइड",
      slug: "annapurna-everest-base-camp-trek-guide",
      excerpt: "TIMS, राष्ट्रिय निकुञ्ज प्रवेश अनुमति, आवश्यक गियर र उच्च हिमाली स्वास्थ्य सावधानीको विस्तृत सूची।",
      content:
        "<p>सगरमाथा आधार शिविर र अन्नपूर्ण क्षेत्र विश्वका लोकप्रिय पदयात्रा मार्ग हुन्। उचित पूर्वतयारी बिना उच्च उचाइमा जानु जोखिमपूर्ण हुन सक्छ।</p><h2>अनिवार्य तयारी बुँदाहरू</h2><ul><li>पदयात्रा अनुमति र स्थानीय प्रवेश शुल्कको अग्रिम जानकारी राख्नुहोस्।</li><li>उचाइमा बिस्तारै हिँड्ने (acclimatization) दिन अनिवार्य समावेश गर्नुहोस्।</li><li>चिसो र हावाबाट बच्ने तहगत (layered) पोसाक छान्नुहोस्।</li></ul>",
    },
    en: {
      title: "Annapurna & Everest Base Camp Trekking: Permits, Costs & Acclimatization",
      slug: "annapurna-everest-base-camp-trekking-permits-costs",
      excerpt: "Everything first-time trekkers need to know about conservation permits, packing essentials, and altitude safety.",
      content:
        "<p>Both the Annapurna Sanctuary and Everest Base Camp trails offer world-class Himalayan scenery backed by established teahouse networks.</p><h2>Key Preparation Checklist</h2><ul><li>Verify local municipality and national park permit requirements ahead of departure.</li><li>Build mandatory acclimatization rest days above 3,000 meters.</li><li>Pack moisture-wicking base layers, windproof shells, and reliable trekking boots.</li></ul>",
    },
  },
  {
    id: "art-tourism-3",
    catIndex: 3,
    authorIndex: 0,
    daysAgo: 6,
    imageUrl: IMG.alpine,
    readMin: 4,
    ne: {
      title: "लुम्बिनी र चितवन सांस्कृतिक तथा वन्यजन्तु पर्यटन: ३ दिने आदर्श कार्यतालिका",
      slug: "lumbini-chitwan-3-day-itinerary",
      excerpt: "मायादेवी मन्दिर, शान्ति दीप र चितवन राष्ट्रिय निकुञ्ज सफारी समेट्ने पारिवारिक भ्रमण योजना।",
      content:
        "<p>तराई क्षेत्रको सांस्कृतिक र प्राकृतिक पर्यटन अनुभव गर्न लुम्बिनी र चितवन उत्कृष्ट जोडी गन्तव्य हुन्।</p><h2>३ दिने कार्यतालिका</h2><ul><li><strong>दिन १:</strong> चितवन पुगी थारू संस्कृति र राप्ती किनारको सूर्यास्त अवलोकन।</li><li><strong>दिन २:</strong> बिहान जङ्गल सफारी र दिउँसो लुम्बिनी प्रस्थान।</li><li><strong>दिन ३:</strong> मायादेवी मन्दिर, अशोक स्तम्भ र अन्तर्राष्ट्रिय विहार क्षेत्र भ्रमण।</li></ul>",
    },
    en: {
      title: "Lumbini & Chitwan Cultural and Wildlife Circuit: 3-Day Family Itinerary",
      slug: "lumbini-chitwan-cultural-wildlife-3-day-itinerary",
      excerpt: "Combine UNESCO heritage at Maya Devi Temple with Chitwan National Park safari in one smooth Terai trip.",
      content:
        "<p>Pairing Lumbini with Chitwan gives families an accessible low-altitude route rich in history, wildlife, and local Tharu hospitality.</p><h2>Suggested 3-Day Plan</h2><ul><li><strong>Day 1:</strong> Arrive in Sauraha, Rapti riverside sunset, and Tharu cultural program.</li><li><strong>Day 2:</strong> Morning jeep safari followed by afternoon transfer to Lumbini.</li><li><strong>Day 3:</strong> Explore Maya Devi Temple, Ashoka Pillar, and international monastic zones.</li></ul>",
    },
  },
  {
    id: "art-tourism-4",
    catIndex: 3,
    authorIndex: 1,
    daysAgo: 9,
    imageUrl: IMG.pokhara,
    readMin: 3,
    ne: {
      title: "होमस्टे पर्यटन: ग्रामीण नेपालको आतिथ्य र स्थानीय परिकारको अनुभव",
      slug: "homestay-tourism-rural-nepal-guide",
      excerpt: "घलेगाउँ, सिरुबारी, पनौती र बर्दियाका सामुदायिक होमस्टेहरूमा कसरी बुकिङ र यात्रा गर्ने?",
      content:
        "<p>सामुदायिक होमस्टेहरूले स्थानीय अर्थतन्त्र बलियो बनाउनुका साथै यात्रीलाई मौलिक नेपाली जीवनशैली नजिकबाट चिन्ने अवसर दिन्छन्।</p><p>घलेगाउँ, सिरुबारी र पनौतीका होमस्टेमा स्थानीय अर्गानिक खाना, लोक संस्कृति र शान्त वातावरणको अनुभव लिन सकिन्छ।</p>",
    },
    en: {
      title: "Community Homestays in Nepal: Authentic Village Hospitality & Local Cuisine",
      slug: "community-homestays-nepal-village-hospitality",
      excerpt: "Discover Ghalegaun, Sirubari, Panauti, and Bardiya community homestays for sustainable rural tourism.",
      content:
        "<p>Community-run homestays directly support rural households while offering travelers warm family hospitality and organic regional dishes.</p><p>Popular hubs include Ghalegaun in Lamjung, Sirubari in Syangja, Panauti in Kavre, and Tharu homestays around Bardiya.</p>",
    },
  },

  // ==================== EDUCATION (4) ====================
  {
    id: "art-edu-1",
    catIndex: 0,
    authorIndex: 1,
    daysAgo: 2,
    imageUrl: IMG.study,
    readMin: 4,
    video: {
      videoId: "aqz-KE-bpKQ",
      titleNe: "छात्रवृत्ति आवेदन र अध्ययन योजना भिडियो मार्गदर्शन",
      titleEn: "Scholarship application and study planning video guide",
    },
    ne: {
      title: "नेपालमा स्नातक र स्नातकोत्तर छात्रवृत्तिका लागि आवेदन दिने सही प्रक्रिया",
      slug: "nepal-chhatrabritti-aabedan-prakriya",
      excerpt: "विश्वविद्यालय, सरकारी तथा अन्तर्राष्ट्रिय छात्रवृत्तिका लागि आवश्यक कागजात, समयसीमा र तयारीका मुख्य बुँदाहरू।",
      content:
        "<p>नेपालका विद्यार्थीहरूका लागि स्वदेश तथा विदेशका विभिन्न विश्वविद्यालय र निकायहरूले हरेक वर्ष छात्रवृत्ति खुलाउँछन्। समयमै सूचना र सही कागजात तयार भएमा छनोट सम्भावना उच्च हुन्छ।</p><h2>आवश्यक आधारभूत कागजात</h2><ul><li>शैक्षिक प्रमाणपत्र र ट्रान्सक्रिप्टको प्रमाणित प्रतिलिपि</li><li>नागरिकता वा राहदानी प्रतिलिपि</li><li>स्पष्ट उद्देश्यपत्र (Statement of Purpose) र दुईवटा सिफारिस पत्र</li></ul><blockquote>आवेदन म्याद सकिनु कम्तीमा २ हप्ताअघि नै सबै कागजात स्क्यान र प्रमाणीकरण पूरा गर्नुहोस्।</blockquote>",
    },
    en: {
      title: "How Nepali Students Can Prepare Strong Undergraduate & Master's Scholarship Applications",
      slug: "nepali-students-scholarship-application-guide",
      excerpt: "Step-by-step checklist for academic transcripts, national scholarships, deadlines, and statement preparation.",
      content:
        "<p>Every year, government agencies, Nepali universities, and international foundations open merit and need-based scholarships. Early document verification is the single biggest advantage.</p><h2>Core Document Checklist</h2><ul><li>Verified academic transcripts and character certificates</li><li>Citizenship or passport copy</li><li>Focused Statement of Purpose and two academic reference letters</li></ul><blockquote>Complete all document scans and attestations at least two weeks before the portal deadline.</blockquote>",
    },
  },
  {
    id: "art-edu-2",
    catIndex: 0,
    authorIndex: 1,
    daysAgo: 4,
    imageUrl: IMG.classroom,
    readMin: 5,
    ne: {
      title: "कक्षा १२ पछि के पढ्ने? नेपालमा प्रविधि, व्यवस्थापन र स्वास्थ्य विषयको तुलना",
      slug: "after-class-12-career-subjects-nepal",
      excerpt: "IT, इन्जिनियरिङ, चिकित्सा, व्यवस्थापन र कृषि क्षेत्रमा अवसर, प्रवेश परीक्षा र दीर्घकालीन सम्भावना।",
      content:
        "<p>कक्षा १२ को नतिजापछि सही विषय र कलेज छनोट गर्नु विद्यार्थीको करियरको महत्वपूर्ण मोड हो। अरूको लहलहैमा भन्दा आफ्नो रुचि र सीपअनुसार निर्णय लिनु बुद्धिमानी हुन्छ।</p><h2>प्रमुख क्षेत्रहरू</h2><ul><li><strong>सूचना प्रविधि (CSIT / BCA / BIT):</strong> सफ्टवेयर, डेटा र डिजिटल उद्यमशीलतामा उच्च माग।</li><li><strong>स्वास्थ्य विज्ञान:</strong> चिकित्सा शिक्षा आयोगको एकीकृत प्रवेश परीक्षा (MECEE) को तयारी।</li><li><strong>व्यवस्थापन (BBA / BBS):</strong> बैंकिङ, लेखा र व्यवसाय सञ्चालनका अवसर।</li></ul>",
    },
    en: {
      title: "After Grade 12 in Nepal: Comparing IT, Management, Engineering & Health Pathways",
      slug: "after-grade-12-nepal-career-pathways-guide",
      excerpt: "Compare entrance exams, tuition expectations, and practical career prospects across major Nepali degree tracks.",
      content:
        "<p>Choosing an undergraduate stream after NEB Grade 12 shapes both skill development and future employability. Base your choice on aptitude rather than peer pressure.</p><h2>Major Tracks Overview</h2><ul><li><strong>Information Technology (CSIT / BCA / BIT):</strong> Growing local and remote engineering opportunities.</li><li><strong>Health Sciences:</strong> Requires early preparation for the Medical Education Commission entrance exam.</li><li><strong>Management (BBA / BBS):</strong> Broad foundation for finance, accounting, and entrepreneurship.</li></ul>",
    },
  },
  {
    id: "art-edu-3",
    catIndex: 0,
    authorIndex: 0,
    daysAgo: 7,
    imageUrl: IMG.students,
    readMin: 4,
    ne: {
      title: "लोकसेवा आयोग तयारी: पाठ्यक्रम विश्लेषण र दैनिक अध्ययन तालिका",
      slug: "loksewa-aayog-preparation-study-plan",
      excerpt: "खरिदार, नायब सुब्बा र शाखा अधिकृत परीक्षाका लागि व्यवस्थित नोट निर्माण र समय व्यवस्थापन रणनीति।",
      content:
        "<p>लोकसेवा परीक्षामा सफलताका लागि केवल धेरै पढ्नुभन्दा पनि पाठ्यक्रम केन्द्रित नियमित अभ्यास र लेखन सीप आवश्यक पर्छ।</p><ul><li>पहिले आधिकारिक पाठ्यक्रम र विगत ५ वर्षका प्रश्नपत्र विश्लेषण गर्नुहोस्।</li><li>दैनिक कम्तीमा १ घण्टा उत्तर लेखन र समयसीमा अभ्यासमा छुट्याउनुहोस्।</li><li>समसामयिक घटनाका लागि आधिकारिक सरकारी प्रतिवेदन र बजेट सारांश पढ्नुहोस्।</li></ul>",
    },
    en: {
      title: "Loksewa Aayog Preparation: Syllabus Breakdown & Daily Study Routine",
      slug: "loksewa-aayog-preparation-syllabus-study-plan",
      excerpt: "Structured note-taking, past-paper analysis, and timed writing strategies for Nepal Public Service Commission exams.",
      content:
        "<p>Success in Public Service Commission (Loksewa) exams relies on disciplined syllabus alignment and structured written answers rather than rote memorization.</p><ul><li>Map every topic directly to the official PSC syllabus and five years of past papers.</li><li>Dedicate daily timed blocks to structured long-form answer writing.</li><li>Track national policy and budget summaries from verified official sources.</li></ul>",
    },
  },
  {
    id: "art-edu-4",
    catIndex: 0,
    authorIndex: 1,
    daysAgo: 10,
    imageUrl: IMG.digital,
    readMin: 3,
    ne: {
      title: "निःशुल्क अनलाइन सीप सिकाइ: नेपाली विद्यार्थीका लागि ५ उपयोगी डिजिटल प्लेटफर्म",
      slug: "free-online-skills-platforms-nepali-students",
      excerpt: "कोडिङ, डिजाइन, अंग्रेजी लेखन र डेटा विश्लेषण घरबाटै सिक्न सकिने विश्वसनीय स्रोतहरू।",
      content:
        "<p>इन्टर्नेटको सही प्रयोग गर्न सके नेपालको जुनसुकै जिल्लाबाट पनि विश्वस्तरीय प्राविधिक सीप सिक्न सकिन्छ।</p><p>दैनिक ४५ मिनेटको निरन्तर अभ्यासले ६ महिनामा रोजगारयोग्य पोर्टफोलियो तयार पार्न सकिन्छ।</p>",
    },
    en: {
      title: "Free Online Skill Building: 5 Practical Learning Resources for Nepali Students",
      slug: "free-online-skill-building-nepali-students",
      excerpt: "Build coding, design, writing, and data skills from any district in Nepal using structured free resources.",
      content:
        "<p>With consistent daily practice, students outside Kathmandu can acquire globally competitive digital skills without expensive coaching.</p><p>Focus on building small real-world projects alongside structured courses to create a strong portfolio.</p>",
    },
  },

  // ==================== HEALTH (4) ====================
  {
    id: "art-health-1",
    catIndex: 2,
    authorIndex: 2,
    daysAgo: 2,
    imageUrl: IMG.health,
    readMin: 4,
    ne: {
      title: "चिसो मौसममा श्वासप्रश्वास र मौसमी रुघाखोकीबाट जोगिने ६ व्यावहारिक उपाय",
      slug: "chiso-mausam-swasthya-sawadhani",
      excerpt: "पुस–माघको चिसो र वायु प्रदूषणका बेला बालबालिका तथा ज्येष्ठ नागरिकको स्वास्थ्य सुरक्षित राख्ने चिकित्सकीय सुझाव।",
      content:
        "<p>जाडो याममा काठमाडौं उपत्यका तथा तराईका जिल्लामा हुस्सु र चिसो बढ्दा रुघाखोकी, दम र श्वासप्रश्वासका समस्या देखिने गर्छन्।</p><h2>दैनिक सावधानी</h2><ul><li>पर्याप्त मनतातो पानी र सन्तुलित झोलिलो आहार सेवन गर्नुहोस्।</li><li>बिहान बाक्लो हुस्सु वा धुलोमा बाहिर निस्कँदा मास्क र न्यानो कपडा प्रयोग गर्नुहोस्।</li><li>बन्द कोठामा कोइला वा ग्यास हिटर बाल्दा हावा आवतजावतको व्यवस्था अनिवार्य राख्नुहोस्।</li><li>लगातार ज्वरो वा सास फेर्न गाह्रो भएमा तुरुन्त स्वास्थ्य संस्थामा जँचाउनुहोस्।</li></ul>",
    },
    en: {
      title: "Winter Respiratory Health in Nepal: 6 Practical Precautions for Cold & Foggy Weeks",
      slug: "winter-respiratory-health-precautions-nepal",
      excerpt: "Evidence-based habits to protect children and older adults during Poush–Magh cold waves and valley air-quality dips.",
      content:
        "<p>Cold winter mornings across the Terai plains and Kathmandu Valley often coincide with dense fog and higher particulate levels.</p><h2>Daily Preventive Habits</h2><ul><li>Stay hydrated with warm fluids and nutrient-dense soups.</li><li>Wear layered warmth and a clean mask during early morning fog or dusty commutes.</li><li>Ensure proper ventilation whenever using indoor heaters.</li><li>Seek timely clinical care if persistent fever or shortness of breath develops.</li></ul>",
    },
  },
  {
    id: "art-health-2",
    catIndex: 2,
    authorIndex: 2,
    daysAgo: 5,
    imageUrl: IMG.nutrition,
    readMin: 4,
    ne: {
      title: "नेपाली भान्साको सन्तुलित आहार: दाल–भातसँगै पोषण कसरी सन्तुलन राख्ने?",
      slug: "nepali-kitchen-balanced-nutrition-guide",
      excerpt: "मधुमेह र उच्च रक्तचापबाट जोगिन दैनिक नेपाली खानामा प्रोटिन, फाइबर र हरियो सागसब्जीको सही अनुपात।",
      content:
        "<p>परम्परागत नेपाली खाना आफैंमा पोषिलो हुन्छ, तर कार्बोहाइड्रेटको मात्रा अत्यधिक र सागसब्जी कम हुँदा जीवनशैलीजन्य रोग बढ्न सक्छन्।</p><ul><li>थालको आधा भाग हरियो सागसब्जी र सलादले भर्नुहोस्।</li><li>भातको मात्रा सन्तुलित राखी दाल, गेडागुडी, दही वा अण्डाबाट प्रोटिन पूरा गर्नुहोस्।</li><li>अत्यधिक नुन र पुनः तताइएको तेलको प्रयोग घटाउनुहोस्।</li></ul>",
    },
    en: {
      title: "Balanced Nutrition in the Nepali Kitchen: Smarter Portions Around Dal-Bhat",
      slug: "balanced-nutrition-nepali-kitchen-dal-bhat-guide",
      excerpt: "How to balance carbohydrates, lentils, greens, and healthy fats to lower diabetes and hypertension risk.",
      content:
        "<p>Traditional Nepali meals are naturally wholesome, yet oversized rice portions paired with low fiber can drive metabolic risks over time.</p><ul><li>Fill half your plate with seasonal leafy greens and cooked vegetables.</li><li>Balance rice servings with lentils, beans, yogurt, or lean protein.</li><li>Limit excess salt and repeatedly reheated cooking oils.</li></ul>",
    },
  },
  {
    id: "art-health-3",
    catIndex: 2,
    authorIndex: 2,
    daysAgo: 8,
    imageUrl: IMG.clinic,
    readMin: 4,
    ne: {
      title: "नेपालमा स्वास्थ्य बीमा कार्यक्रम: दर्ता प्रक्रिया, सुविधा र नवीकरण जानकारी",
      slug: "nepal-health-insurance-registration-guide",
      excerpt: "स्वास्थ्य बीमा बोर्डअन्तर्गत परिवार दर्ता, प्रथम सेवा विन्दु छनोट र वार्षिक नवीकरणको सरल गाइड।",
      content:
        "<p>नेपाल सरकारको स्वास्थ्य बीमा कार्यक्रमले मध्यम तथा न्यून आय भएका परिवारलाई आकस्मिक उपचार खर्चको भारबाट जोगाउन मद्दत गर्छ।</p><ul><li>वडास्तरका दर्ता सहयोगीमार्फत परिवारका सदस्यको विवरण दर्ता गर्न सकिन्छ।</li><li>प्रथम सेवा विन्दु (First Service Point) नजिकको सूचीकृत सरकारी अस्पताल छान्नुहोस्।</li><li>म्याद सकिनुअघि नै वार्षिक नवीकरण गर्दा सेवा निरन्तर रहन्छ।</li></ul>",
    },
    en: {
      title: "Nepal National Health Insurance Program: Enrollment, Coverage & Renewal Guide",
      slug: "nepal-health-insurance-enrollment-renewal-guide",
      excerpt: "Practical overview of family registration, choosing a First Service Point, and renewing coverage on time.",
      content:
        "<p>Nepal's Health Insurance Board program helps protect households against unexpected hospital and diagnostic expenses.</p><ul><li>Register household members through your local ward enrollment assistant.</li><li>Select a nearby accredited public hospital as your First Service Point.</li><li>Renew annually before expiration to avoid coverage gaps.</li></ul>",
    },
  },
  {
    id: "art-health-4",
    catIndex: 2,
    authorIndex: 2,
    daysAgo: 11,
    imageUrl: IMG.health,
    readMin: 3,
    ne: {
      title: "डिजिटल स्क्रिन र आँखाको स्वास्थ्य: मोबाइल–कम्प्युटर प्रयोगकर्ताका लागि २०–२०–२० नियम",
      slug: "digital-screen-eye-care-20-20-20-rule",
      excerpt: "लामो समय स्क्रिन हेर्दा हुने आँखाको थकान, टाउको दुखाइ र निद्राको समस्या कम गर्ने व्यावहारिक अभ्यास।",
      content:
        "<p>अध्ययन र कामका सिलसिलामा दिनको ८–१० घण्टा स्क्रिन हेर्ने बानीले आँखा सुख्खा हुने समस्या तीव्र रूपमा बढेको छ।</p><p>हरेक २० मिनेटमा २० फिट टाढाको वस्तुलाई २० सेकेन्डसम्म हेर्ने बानीले आँखाको मांसपेशीलाई ठूलो राहत दिन्छ।</p>",
    },
    en: {
      title: "Screen Time & Eye Health: Why the 20-20-20 Rule Matters for Daily Work",
      slug: "screen-time-eye-health-20-20-20-rule",
      excerpt: "Simple daily ergonomics to prevent digital eye strain, headaches, and sleep disruption.",
      content:
        "<p>Long hours in front of laptops and phones reduce blink rates and trigger dry eyes and tension headaches.</p><p>Every 20 minutes, look at an object 20 feet away for 20 seconds, and keep screens slightly below eye level.</p>",
    },
  },

  // ==================== TRAVEL (4) ====================
  {
    id: "art-travel-1",
    catIndex: 1,
    authorIndex: 0,
    daysAgo: 3,
    imageUrl: IMG.pokhara,
    readMin: 3,
    ne: {
      title: "काठमाडौं–पोखरा यात्रा गाइड: सडक, हवाई उडान र बस सेवाको तुलनात्मक विवरण",
      slug: "kathmandu-pokhara-yatra-guide",
      excerpt: "पर्यटक बस, निजी सवारी र आन्तरिक उडानको समय, सुविधा र यात्रा पूर्व तयारीसम्बन्धी अद्यावधिक जानकारी।",
      content:
        "<p>काठमाडौंबाट पोखरा पुग्न सडक मार्ग र आन्तरिक हवाई उडान दुवै लोकप्रिय विकल्प हुन्। यात्राको उद्देश्य, मौसम र समयअनुसार सही विकल्प रोज्न सकिन्छ।</p><ul><li><strong>पर्यटक बस:</strong> बिहान ७ बजे सोह्रखुट्टे/बालाजु क्षेत्रबाट प्रस्थान, किफायती र सुरक्षित।</li><li><strong>आन्तरिक उडान:</strong> करिब २५ मिनेटको उडान, मौसम सफा हुँदा हिमशृङ्खलाको उत्कृष्ट दृश्य।</li></ul><p>उडान लिनुअघि कास्की र काठमाडौं जिल्लाको मौसम विवरण जाँच गर्दा ढिलाइको सम्भावना बुझ्न सजिलो हुन्छ।</p>",
    },
    en: {
      title: "Kathmandu to Pokhara Travel Guide: Highway, Tourist Bus & Flight Comparison",
      slug: "kathmandu-to-pokhara-travel-guide-bus-flight",
      excerpt: "Compare travel duration, road conditions, flight schedules, and weather tips between Kathmandu and Pokhara.",
      content:
        "<p>Travelers moving between Kathmandu and Pokhara can choose between tourist coaches, private vehicles, or 25-minute domestic flights.</p><ul><li><strong>Tourist Coaches:</strong> Morning departures with predictable rest stops and budget-friendly fares.</li><li><strong>Domestic Flights:</strong> 25 minutes in the air with clear Himalayan views on crisp mornings.</li></ul><p>Checking both Kathmandu and Kaski district weather before departure helps anticipate morning fog delays.</p>",
    },
  },
  {
    id: "art-travel-2",
    catIndex: 1,
    authorIndex: 0,
    daysAgo: 5,
    imageUrl: IMG.mapTravel,
    readMin: 4,
    ne: {
      title: "पहाडी राजमार्गमा सुरक्षित यात्रा: वर्षा र जाडो मौसममा ध्यान दिनुपर्ने कुराहरू",
      slug: "safe-highway-travel-nepal-hills",
      excerpt: "रात्रिकालीन यात्रा, हुस्सु, पहिरो सम्भावित क्षेत्र र आपत्कालीन सम्पर्क नम्बरहरूको उपयोगी सूची।",
      content:
        "<p>नेपालका पहाडी राजमार्गहरूमा मौसमअनुसार सडक अवस्था छिटो परिवर्तन हुन्छ। यात्रा अघि पूर्वतयारी गर्नु अत्यन्त जरुरी छ।</p><ul><li>बिहानको बाक्लो हुस्सुमा फग लाइट र सुरक्षित गति कायम राख्नुहोस्।</li><li>लामो दूरीको यात्रामा पानी, प्राथमिक उपचार सामग्री र पावरब्याङ्क साथमा राख्नुहोस्।</li></ul>",
    },
    en: {
      title: "Safe Highway Travel in Nepal's Hills: Monsoon & Winter Driving Checklist",
      slug: "safe-highway-travel-nepal-hills-checklist",
      excerpt: "Practical tips for fog visibility, landslide-prone corridors, rest stops, and emergency preparedness.",
      content:
        "<p>Road conditions along Nepal's hill highways shift quickly with fog, rain, and ongoing road-widening projects.</p><ul><li>Avoid rushing through early-morning valley fog and maintain safe braking distances.</li><li>Carry drinking water, a basic first-aid kit, and a charged power bank on long routes.</li></ul>",
    },
  },
  {
    id: "art-travel-3",
    catIndex: 1,
    authorIndex: 1,
    daysAgo: 8,
    imageUrl: IMG.alpine,
    readMin: 4,
    ne: {
      title: "पूर्वी नेपाल यात्रा: विराटनगर, धरान, भेडेटार र इलाम ३ दिने मार्गदर्शिका",
      slug: "eastern-nepal-road-trip-dharan-ilam",
      excerpt: "कोशी प्रदेशका प्रमुख सहर, चिया बगान र हिल स्टेशन जोड्ने सहज सप्ताहान्त यात्रा योजना।",
      content:
        "<p>पूर्वी नेपालको सफा सडक सञ्जाल र विविध मौसमका कारण विराटनगर–धरान–भेडेटार–इलाम मार्ग आन्तरिक यात्रीको रोजाइमा परेको छ।</p><p>भेडेटारको चिसो हावा र कन्यामको चिया बगान एकै यात्रामा समेट्न सकिन्छ।</p>",
    },
    en: {
      title: "Eastern Nepal Road Trip: Biratnagar, Dharan, Bhedetar & Ilam 3-Day Route",
      slug: "eastern-nepal-road-trip-dharan-bhedetar-ilam",
      excerpt: "Connect Koshi Province's plains, hill stations, and tea gardens in an easy weekend travel loop.",
      content:
        "<p>Well-connected highways make Eastern Nepal ideal for short scenic trips moving from warm plains to misty tea hills within hours.</p><p>Highlights include Dharan's clean boulevards, Bhedetar's ridge views, and Kanyam's iconic tea terraces.</p>",
    },
  },
  {
    id: "art-travel-4",
    catIndex: 1,
    authorIndex: 0,
    daysAgo: 12,
    imageUrl: IMG.himalaya,
    readMin: 3,
    ne: {
      title: "नेपालमा आन्तरिक हवाई यात्रा: ब्यागेज नियम, चेक–इन र मौसम ढिलाइ व्यवस्थापन",
      slug: "nepal-domestic-flight-travel-tips",
      excerpt: "लुक्ला, जोमसोम, पोखरा र भद्रपुर उडानमा यात्रुले जान्नैपर्ने व्यावहारिक सुझावहरू।",
      content:
        "<p>पहाडी विमानस्थलहरूमा मौसमका कारण उडान समय परिवर्तन हुन सक्छ। बिहानको पहिलो उडान छान्नु प्रायः बढी भरपर्दो हुन्छ।</p><p>चेक–इनका लागि कम्तीमा १ घण्टाअघि विमानस्थल पुग्नुहोस् र मान्य परिचयपत्र साथमा राख्नुहोस्।</p>",
    },
    en: {
      title: "Domestic Flights in Nepal: Baggage Limits, Check-In & Weather Buffer Tips",
      slug: "domestic-flights-nepal-baggage-weather-tips",
      excerpt: "Smart planning advice for flights to Pokhara, Bhadrapur, Jomsom, and Lukla.",
      content:
        "<p>Mountain airfields are sensitive to afternoon winds and cloud buildup, making early morning flights the most reliable option.</p><p>Arrive at least one hour prior to departure with valid ID and verify cabin/checked weight limits.</p>",
    },
  },

  // ==================== NEPAL INFO (4) ====================
  {
    id: "art-info-1",
    catIndex: 4,
    authorIndex: 1,
    daysAgo: 2,
    imageUrl: IMG.digital,
    readMin: 4,
    video: {
      videoId: "M7lc1UVf-VE",
      titleNe: "नेपालमा डिजिटल नागरिक सेवा प्रयोग गर्ने तरिका",
      titleEn: "How to use Nepal's digital public services effectively",
    },
    ne: {
      title: "नागरिक एप र अनलाइन सरकारी सेवा: घरबाटै लिन सकिने प्रमुख डिजिटल सेवाहरू",
      slug: "nagarik-app-online-sarkari-sewa-nepal",
      excerpt: "प्यान दर्ता, राहदानी विवरण, मालपोत, सवारी कर र प्रहरी चारित्रिक प्रमाणपत्र अनलाइनबाट कसरी लिने?",
      content:
        "<p>नेपालमा डिजिटल नागरिक सेवाको विस्तारसँगै धेरै सरकारी कामकाजका लागि लामो लाइन बस्नु नपर्ने अवस्था बन्दै गएको छ।</p><h2>प्रमुख अनलाइन सेवाहरू</h2><ul><li>प्यान (PAN) नम्बर दर्ता तथा विवरण प्रमाणीकरण</li><li>सवारी चालक अनुमतिपत्र तथा वार्षिक कर स्थिति जाँच</li><li>प्रहरी चारित्रिक प्रमाणपत्रका लागि अनलाइन आवेदन</li><li>शैक्षिक प्रमाणपत्र र मतदाता विवरण प्रमाणीकरण</li></ul>",
    },
    en: {
      title: "Nagarik App & Online Public Services in Nepal: Essential Digital Services Explained",
      slug: "nagarik-app-online-public-services-nepal-guide",
      excerpt: "How to access PAN registration, police clearance, vehicle tax checks, and verified civic records online.",
      content:
        "<p>Nepal's expanding e-governance tools allow citizens to complete common verifications and applications without standing in long office queues.</p><h2>Key Online Services</h2><ul><li>PAN registration and tax record verification</li><li>Driving license and annual vehicle tax status lookup</li><li>Online police clearance certificate application</li><li>Digital citizen identity and voter record checks</li></ul>",
    },
  },
  {
    id: "art-info-2",
    catIndex: 4,
    authorIndex: 1,
    daysAgo: 4,
    imageUrl: IMG.office,
    readMin: 5,
    ne: {
      title: "नेपालमा ई–पासपोर्ट (विद्युतीय राहदानी) आवेदन: अनलाइन फारम र बायोमेट्रिक प्रक्रिया",
      slug: "nepal-e-passport-online-application-guide",
      excerpt: "राहदानी विभागको पोर्टलबाट समय बुक गर्ने, राष्ट्रिय परिचयपत्र नम्बर लिने र शुल्क बुझाउने पूर्ण चरण।",
      content:
        "<p>विद्युतीय राहदानी (e-Passport) का लागि राष्ट्रिय परिचयपत्र (NID) नम्बर अनिवार्य गरिएको छ। अनलाइनबाट मिति र स्थान छानेर फारम भर्न सकिन्छ।</p><ul><li>पहिले जिल्ला प्रशासन कार्यालयबाट राष्ट्रिय परिचयपत्र नम्बर प्राप्त गर्नुहोस्।</li><li>आधिकारिक पोर्टलमा सही हिज्जे र जन्ममिति रुजु गरी अपोइन्टमेन्ट बुक गर्नुहोस्।</li><li>तोकिएको मितिमा सक्कल नागरिकता र रसिदसहित बायोमेट्रिकका लागि उपस्थित हुनुहोस्।</li></ul>",
    },
    en: {
      title: "Nepal e-Passport Online Application: NID Requirement, Booking & Biometrics",
      slug: "nepal-e-passport-online-application-steps",
      excerpt: "Step-by-step instructions for National ID verification, portal slot booking, fees, and biometric enrollment.",
      content:
        "<p>Obtaining an electronic passport in Nepal requires a National Identity (NID) number before booking an online appointment slot.</p><ul><li>Complete NID registration at your District Administration Office first.</li><li>Double-check spelling and birthdates on the official Department of Passports portal.</li><li>Bring original citizenship, printed form, and payment voucher on your appointment date.</li></ul>",
    },
  },
  {
    id: "art-info-3",
    catIndex: 4,
    authorIndex: 0,
    daysAgo: 7,
    imageUrl: IMG.digital,
    readMin: 4,
    ne: {
      title: "डिजिटल भुक्तानी सुरक्षा: QR, मोबाइल बैंकिङ र अनलाइन ठगीबाट बच्ने उपाय",
      slug: "digital-payment-safety-nepal-guide",
      excerpt: "OTP सुरक्षा, नक्कली लिङ्क पहिचान र सुरक्षित QR भुक्तानीका लागि हरेक नागरिकले अपनाउनुपर्ने नियम।",
      content:
        "<p>नेपालमा QR र मोबाइल बैंकिङ कारोबार तीव्र रूपमा बढेसँगै अनलाइन ठगीका घटना पनि बढेका छन्। सामान्य सतर्कताले ठूलो आर्थिक क्षति रोक्न सकिन्छ।</p><ul><li>आफ्नो OTP, PIN वा पासवर्ड फोन वा मेसेजमा कहिल्यै कसैलाई नदिनुहोस्।</li><li>चिट्ठा वा उपहारको नाममा आउने अपरिचित लिङ्कमा क्लिक नगर्नुहोस्।</li><li>भुक्तानी पुष्टि गर्नुअघि प्राप्तकर्ताको नाम सधैं रुजु गर्नुहोस्।</li></ul>",
    },
    en: {
      title: "Digital Payment Safety in Nepal: Protecting Against OTP Scams & Fake Links",
      slug: "digital-payment-safety-nepal-otp-guide",
      excerpt: "Essential habits for secure QR transactions, mobile banking hygiene, and spotting phishing attempts.",
      content:
        "<p>As QR payments and mobile banking become everyday habits across Nepal, basic digital security awareness is vital for every account holder.</p><ul><li>Never share OTP codes, PINs, or passwords over phone calls or chat apps.</li><li>Ignore unsolicited lottery or prize links asking for wallet logins.</li><li>Always verify the merchant's registered name before confirming a QR transfer.</li></ul>",
    },
  },
  {
    id: "art-info-4",
    catIndex: 4,
    authorIndex: 0,
    daysAgo: 10,
    imageUrl: IMG.office,
    readMin: 3,
    ne: {
      title: "नेपालका ७ प्रदेश र ७७ जिल्लाको संक्षिप्त भौगोलिक तथा प्रशासनिक परिचय",
      slug: "nepal-7-provinces-77-districts-overview",
      excerpt: "कोशीदेखि सुदूरपश्चिमसम्म सातै प्रदेशका राजधानी, जिल्ला संख्या र प्रमुख विशेषताहरू एकै ठाउँमा।",
      content:
        "<p>संघीय लोकतान्त्रिक गणतन्त्र नेपाल ७ प्रदेश र ७७ जिल्लामा विभाजित छ। हरेक प्रदेशको आफ्नै भौगोलिक, सांस्कृतिक र आर्थिक पहिचान छ।</p><p>तपाईंले यस प्लेटफर्मको मौसम खण्डबाट ७७ वटै जिल्लाको नाम, प्रदेश र अद्यावधिक मौसम विवरण एकै क्लिकमा हेर्न सक्नुहुन्छ।</p>",
    },
    en: {
      title: "Nepal's 7 Provinces & 77 Districts: A Quick Geographic and Administrative Guide",
      slug: "nepal-7-provinces-77-districts-overview-guide",
      excerpt: "Reference summary of all seven provinces from Koshi to Sudurpashchim, capitals, and district counts.",
      content:
        "<p>Federal Nepal is organized into 7 provinces and 77 districts spanning the Terai plains, mid-hills, and high Himalayas.</p><p>Explore all 77 districts interactively with live weather conditions directly on our Nepal Weather Map.</p>",
    },
  },
];

function makeMedia(id: string, url: string, altNe: string, altEn: string) {
  return {
    id,
    filename: `${id}.jpg`,
    originalName: `${id}.jpg`,
    mimeType: "image/jpeg",
    sizeBytes: 120000,
    width: 1200,
    height: 675,
    storageProvider: "LOCAL" as const,
    storageKey: `static/${id}.jpg`,
    url,
    altTextNe: altNe,
    altTextEn: altEn,
    captionNe: null,
    captionEn: null,
    uploadedById: null,
    createdAt: NOW,
    updatedAt: NOW,
  };
}

export const STATIC_ARTICLES = POST_SEEDS.map((seed) => {
  const category = STATIC_CATEGORIES[seed.catIndex]!;
  const author = STATIC_AUTHORS[seed.authorIndex]!;
  const pubDate = new Date(NOW.getTime() - seed.daysAgo * 86_400_000);
  const catNe = category.translations.find((t) => t.language === Language.NE)!;
  const catEn = category.translations.find((t) => t.language === Language.EN)!;

  return {
    id: seed.id,
    status: ArticleStatus.PUBLISHED,
    isFeatured: Boolean(seed.isFeatured),
    featuredOrder: seed.isFeatured ? 1 : 0,
    categoryId: category.id,
    category,
    authorId: author.id,
    author,
    featuredImageId: `media-${seed.id}`,
    featuredImage: makeMedia(`media-${seed.id}`, seed.imageUrl, seed.ne.title, seed.en.title),
    youtubeEmbeds: seed.video ? [seed.video] : [],
    publishedAt: pubDate,
    createdById: null,
    updatedById: null,
    createdAt: pubDate,
    updatedAt: pubDate,
    tags: [
      {
        articleId: seed.id,
        tagId: `tag-${category.id}`,
        tag: {
          id: `tag-${category.id}`,
          nameNe: catNe.name,
          nameEn: catEn.name,
          slugNe: catNe.slug,
          slugEn: catEn.slug,
          createdAt: NOW,
          updatedAt: NOW,
        },
      },
    ],
    gallery: [],
    translations: [
      {
        id: `${seed.id}-ne`,
        articleId: seed.id,
        language: Language.NE,
        title: seed.ne.title,
        slug: seed.ne.slug,
        excerpt: seed.ne.excerpt,
        content: seed.ne.content,
        seoTitle: null,
        seoDescription: null,
        ogImageId: null,
        ogImage: null,
        canonicalUrl: null,
        readingTimeMinutes: seed.readMin,
        createdAt: pubDate,
        updatedAt: pubDate,
      },
      {
        id: `${seed.id}-en`,
        articleId: seed.id,
        language: Language.EN,
        title: seed.en.title,
        slug: seed.en.slug,
        excerpt: seed.en.excerpt,
        content: seed.en.content,
        seoTitle: null,
        seoDescription: null,
        ogImageId: null,
        ogImage: null,
        canonicalUrl: null,
        readingTimeMinutes: seed.readMin,
        createdAt: pubDate,
        updatedAt: pubDate,
      },
    ],
  };
});
