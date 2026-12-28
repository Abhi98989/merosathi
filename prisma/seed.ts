import { PrismaClient, RoleName, Language, ArticleStatus, CalendarEventType } from "@prisma/client";
import bcrypt from "bcryptjs";
import { NEPAL_77_DISTRICTS } from "../src/modules/weather/districts-data";

const prisma = new PrismaClient();

const PERMISSIONS = [
  { key: "article:create", description: "Create new articles" },
  { key: "article:edit", description: "Edit existing articles" },
  { key: "article:publish", description: "Publish or archive articles" },
  { key: "article:delete", description: "Delete articles" },
  { key: "article:feature", description: "Mark articles as featured" },
  { key: "category:manage", description: "Create, edit, and delete categories" },
  { key: "tag:manage", description: "Create, edit, and delete tags" },
  { key: "author:manage", description: "Manage authors" },
  { key: "media:upload", description: "Upload and manage media assets" },
  { key: "weather:manage", description: "Manage weather districts and cache" },
  { key: "calendar:manage", description: "Manage Nepali Patro events and holidays" },
  { key: "settings:manage", description: "Manage website branding and settings" },
  { key: "users:manage", description: "Manage admin users, roles, and permissions" },
  { key: "audit:read", description: "View administrative audit logs" },
] as const;

const EDITOR_DEFAULT_PERMISSIONS = [
  "article:create",
  "article:edit",
  "category:manage",
  "tag:manage",
  "media:upload",
];

const INITIAL_CATEGORIES = [
  {
    sortOrder: 1,
    ne: { name: "शिक्षा", slug: "siksha", description: "नेपालको शिक्षा, परीक्षा, छात्रवृत्ति र सिकाइ सम्बन्धी उपयोगी जानकारी।" },
    en: { name: "Education", slug: "education", description: "Guides on exams, scholarships, universities, and learning in Nepal." },
  },
  {
    sortOrder: 2,
    ne: { name: "यात्रा", slug: "yatra", description: "नेपालका गन्तव्य, यातायात, मार्गदर्शिका र यात्रा टिप्स।" },
    en: { name: "Travel", slug: "travel", description: "Destinations, routes, transport updates, and travel guides across Nepal." },
  },
  {
    sortOrder: 3,
    ne: { name: "स्वास्थ्य", slug: "swasthya", description: "विश्वसनीय स्वास्थ्य सचेतना, पोषण र जीवनशैली सम्बन्धी लेखहरू।" },
    en: { name: "Health", slug: "health", description: "Practical health awareness, wellness, and medical information." },
  },
  {
    sortOrder: 4,
    ne: { name: "पर्यटन", slug: "paryatan", description: "हिमाल, पदयात्रा, सम्पदा र नेपालको पर्यटन प्रवर्द्धन।" },
    en: { name: "Tourism", slug: "tourism", description: "Trekking, heritage sites, culture, and tourism insights in Nepal." },
  },
  {
    sortOrder: 5,
    ne: { name: "नेपाल जानकारी", slug: "nepal-jankari", description: "नागरिक सेवा, प्रविधि, सरकारी प्रक्रिया र दैनिक उपयोगी सूचना।" },
    en: { name: "Nepal Info", slug: "nepal-info", description: "Public services, digital guides, civic information, and useful Nepal resources." },
  },
];

async function main() {
  console.log("Seeding Mero Digital Sathi database...");

  // 1. Permissions
  for (const perm of PERMISSIONS) {
    await prisma.permission.upsert({
      where: { key: perm.key },
      update: { description: perm.description },
      create: { key: perm.key, description: perm.description },
    });
  }

  // 2. Roles
  const adminRole = await prisma.role.upsert({
    where: { name: RoleName.ADMIN },
    update: { description: "Full platform administrator" },
    create: { name: RoleName.ADMIN, description: "Full platform administrator" },
  });

  const editorRole = await prisma.role.upsert({
    where: { name: RoleName.EDITOR },
    update: { description: "Content editor (publish requires explicit permission)" },
    create: {
      name: RoleName.EDITOR,
      description: "Content editor (publish requires explicit permission)",
    },
  });

  const allPermissions = await prisma.permission.findMany();
  for (const perm of allPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: adminRole.id, permissionId: perm.id },
    });

    if (EDITOR_DEFAULT_PERMISSIONS.includes(perm.key)) {
      await prisma.rolePermission.upsert({
        where: { roleId_permissionId: { roleId: editorRole.id, permissionId: perm.id } },
        update: {},
        create: { roleId: editorRole.id, permissionId: perm.id },
      });
    }
  }

  // 3. Default Admin User
  const adminEmail = process.env.SEED_ADMIN_EMAIL || "admin@merodigitalsathi.com";
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "ChangeMe!StrongPassword2026";
  const adminName = process.env.SEED_ADMIN_NAME || "Mero Digital Sathi Admin";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
      roleId: adminRole.id,
      isActive: true,
    },
  });

  // 4. Default Website Settings
  await prisma.websiteSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      siteNameNe: "मेरो डिजिटल साथी",
      siteNameEn: "Mero Digital Sathi",
      taglineNe: "सबैका लागि, एकै डिजिटल साथी",
      taglineEn: "One Digital Companion for Everyone in Nepal",
      descriptionNe: "शिक्षा, यात्रा, स्वास्थ्य, पर्यटन र नेपाल सम्बन्धी उपयोगी जानकारी एकै ठाउँमा।",
      descriptionEn: "Trusted guides on education, travel, health, tourism, and useful information across Nepal.",
      contactEmail: "info@merodigitalsathi.com",
      addressNe: "काठमाडौं, नेपाल",
      addressEn: "Kathmandu, Nepal",
      defaultWeatherDistrict: "kathmandu",
      weatherCacheTtlMinutes: 30,
      weatherProvider: "open-meteo",
      defaultLanguage: Language.NE,
    },
  });

  // 5. All 77 Districts of Nepal
  for (const d of NEPAL_77_DISTRICTS) {
    await prisma.weatherDistrict.upsert({
      where: { code: d.code },
      update: {
        nameEn: d.nameEn,
        nameNe: d.nameNe,
        provinceNumber: d.provinceNumber,
        provinceEn: d.provinceEn,
        provinceNe: d.provinceNe,
        headquartersEn: d.headquartersEn,
        latitude: d.latitude,
        longitude: d.longitude,
        isDefault: Boolean(d.isDefault),
      },
      create: {
        code: d.code,
        nameEn: d.nameEn,
        nameNe: d.nameNe,
        provinceNumber: d.provinceNumber,
        provinceEn: d.provinceEn,
        provinceNe: d.provinceNe,
        headquartersEn: d.headquartersEn,
        latitude: d.latitude,
        longitude: d.longitude,
        isDefault: Boolean(d.isDefault),
        isActive: true,
      },
    });
  }

  // 6. Default Author
  const editorialAuthor = await prisma.author.upsert({
    where: { slug: "mero-digital-sathi-desk" },
    update: {},
    create: {
      slug: "mero-digital-sathi-desk",
      nameNe: "मेरो डिजिटल साथी डेस्क",
      nameEn: "Mero Digital Sathi Editorial Desk",
      roleNe: "सम्पादकीय टोली",
      roleEn: "Editorial Team",
      bioNe: "शिक्षा, स्वास्थ्य, यात्रा, पर्यटन र नागरिक सूचनामा केन्द्रित विश्वसनीय सम्पादकीय टोली।",
      bioEn: "Dedicated editorial team researching education, health, travel, tourism, and civic guides for Nepal.",
      email: "editorial@merodigitalsathi.com",
    },
  });

  // 7. Initial Categories
  const categoryIds: string[] = [];
  for (const cat of INITIAL_CATEGORIES) {
    const existing = await prisma.categoryTranslation.findUnique({
      where: { language_slug: { language: Language.EN, slug: cat.en.slug } },
    });

    if (existing) {
      categoryIds.push(existing.categoryId);
    } else {
      const created = await prisma.category.create({
        data: {
          sortOrder: cat.sortOrder,
          isActive: true,
          translations: {
            create: [
              {
                language: Language.NE,
                name: cat.ne.name,
                slug: cat.ne.slug,
                description: cat.ne.description,
              },
              {
                language: Language.EN,
                name: cat.en.name,
                slug: cat.en.slug,
                description: cat.en.description,
              },
            ],
          },
        },
      });
      categoryIds.push(created.id);
    }
  }

  // 8. Sample Bilingual Published Article (only if none exist)
  const existingArticles = await prisma.article.count();
  if (existingArticles === 0 && categoryIds[3]) {
    await prisma.article.create({
      data: {
        status: ArticleStatus.PUBLISHED,
        isFeatured: true,
        featuredOrder: 1,
        categoryId: categoryIds[3],
        authorId: editorialAuthor.id,
        publishedAt: new Date(),
        createdById: adminUser.id,
        updatedById: adminUser.id,
        translations: {
          create: [
            {
              language: Language.NE,
              title: "नेपाल भ्रमण र डिजिटल जानकारीका लागि मेरो डिजिटल साथीको मार्गदर्शन",
              slug: "nepal-bhraman-ra-digital-jankari-margadarshan",
              excerpt: "नेपालका प्रमुख पर्यटकीय गन्तव्य, मौसम पूर्वानुमान, नेपाली पात्रो र आवश्यक नागरिक सूचना एउटै प्लेटफर्ममा।",
              content:
                "<p>मेरो डिजिटल साथी नेपालको शिक्षा, स्वास्थ्य, यात्रा, पर्यटन र दैनिक उपयोगी जानकारीलाई व्यवस्थित र भरपर्दो रूपमा प्रस्तुत गर्ने द्विभाषी डिजिटल प्लेटफर्म हो।</p><h2>तपाईंले यहाँ के पाउनुहुन्छ?</h2><ul><li>७७ वटै जिल्लाको अद्यावधिक मौसम विवरण</li><li>विश्वसनीय नेपाली पात्रो (वि.सं. र ई.सं. मिति तथा चाडपर्व)</li><li>नेपाली र अंग्रेजी दुवै भाषामा मौलिक तथा प्रमाणित लेखहरू</li></ul>",
              seoTitle: "नेपाल भ्रमण र डिजिटल जानकारी | मेरो डिजिटल साथी",
              seoDescription: "नेपालको शिक्षा, यात्रा, स्वास्थ्य, पर्यटन र ७७ जिल्लाको मौसम जानकारी।",
              readingTimeMinutes: 2,
            },
            {
              language: Language.EN,
              title: "Welcome to Mero Digital Sathi: Your Bilingual Guide to Nepal",
              slug: "welcome-to-mero-digital-sathi-bilingual-guide-nepal",
              excerpt: "Explore verified Nepali and English guides on education, travel, health, tourism, 77-district weather, and the Nepali Patro.",
              content:
                "<p>Mero Digital Sathi is built to be Nepal's dependable bilingual digital information companion, bringing together practical guides across education, travel, health, tourism, and public information.</p><h2>Key Platform Highlights</h2><ul><li>Live weather coverage for all 77 districts of Nepal</li><li>Accurate Bikram Sambat (BS) and Gregorian (AD) Nepali Patro</li><li>Independently authored Nepali and English editorial articles</li></ul>",
              seoTitle: "Welcome to Mero Digital Sathi | Bilingual Nepal Guide",
              seoDescription: "Explore verified guides on education, travel, health, tourism, and 77-district Nepal weather.",
              readingTimeMinutes: 2,
            },
          ],
        },
      },
    });
  }

  // 9. Sample Nepali Patro Events (2083 BS)
  const existingEvents = await prisma.calendarEvent.count();
  if (existingEvents === 0) {
    await prisma.calendarEvent.createMany({
      data: [
        {
          bsYear: 2083,
          bsMonth: 1,
          bsDay: 1,
          titleNe: "नयाँ वर्ष २०८३",
          titleEn: "Nepali New Year 2083 BS",
          eventType: CalendarEventType.PUBLIC_HOLIDAY,
          isPublicHoliday: true,
          createdById: adminUser.id,
        },
        {
          bsYear: 2083,
          bsMonth: 6,
          bsDay: 3,
          titleNe: "संविधान दिवस",
          titleEn: "Constitution Day",
          eventType: CalendarEventType.PUBLIC_HOLIDAY,
          isPublicHoliday: true,
          createdById: adminUser.id,
        },
        {
          bsYear: 2083,
          bsMonth: 9,
          bsDay: 15,
          titleNe: "तमु ल्होसार",
          titleEn: "Tamu Lhosar",
          eventType: CalendarEventType.FESTIVAL,
          isPublicHoliday: true,
          createdById: adminUser.id,
        },
        {
          bsYear: 2083,
          bsMonth: 10,
          bsDay: 1,
          titleNe: "माघे संक्रान्ति",
          titleEn: "Maghe Sankranti",
          eventType: CalendarEventType.FESTIVAL,
          isPublicHoliday: true,
          createdById: adminUser.id,
        },
        {
          bsYear: 2083,
          bsMonth: 11,
          bsDay: 7,
          titleNe: "प्रजातन्त्र दिवस",
          titleEn: "Democracy Day",
          eventType: CalendarEventType.PUBLIC_HOLIDAY,
          isPublicHoliday: true,
          createdById: adminUser.id,
        },
      ],
    });
  }

  console.log("Seed completed successfully (77 districts, roles, permissions, categories, initial content).");
}

main()
  .catch((e) => {
    console.error("Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
