import { closeDatabasePool, query } from "../../config/database";

const INITIAL_CATEGORIES = [
  {
    name: "Travel",
    slug: "travel",
    description: "Destinations, routes, transport updates, and travel guides across Nepal.",
  },
  {
    name: "Health",
    slug: "health",
    description: "Practical health awareness, seasonal care, and nutrition guides.",
  },
  {
    name: "Tourism",
    slug: "tourism",
    description: "Himalayan trekking, heritage circuits, and Nepal tourism insights.",
  },
  {
    name: "Education",
    slug: "education",
    description: "Scholarships, exams, universities, and digital learning guides in Nepal.",
  },
  {
    name: "Nepal Info",
    slug: "nepal-info",
    description: "Public services, digital guides, and useful citizen information.",
  },
];

async function seedCategories() {
  for (const cat of INITIAL_CATEGORIES) {
    await query(
      `INSERT INTO categories (name, slug, description)
       VALUES ($1, $2, $3)
       ON CONFLICT (slug) DO UPDATE
         SET name = EXCLUDED.name,
             description = EXCLUDED.description`,
      [cat.name, cat.slug, cat.description]
    );
  }
  console.log(`Seeded ${INITIAL_CATEGORIES.length} categories successfully.`);
}

seedCategories()
  .catch((err) => {
    console.error("Category seed failed:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabasePool();
  });
