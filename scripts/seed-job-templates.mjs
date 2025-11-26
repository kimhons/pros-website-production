import { drizzle } from "drizzle-orm/mysql2";
import { jobImportTemplates } from "../drizzle/schema.ts";

const db = drizzle(process.env.DATABASE_URL);

const templates = [
  {
    name: "Indeed Healthcare Jobs",
    description: "Pre-configured template for importing healthcare jobs from Indeed",
    source: "indeed",
    category: "healthcare",
    config: JSON.stringify({
      query: "radiation oncology OR medical physicist OR dosimetrist OR radiation therapist",
      radius: "50",
      jobType: "fulltime",
    }),
    syncFrequency: 24, // Daily
    isActive: 1,
  },
  {
    name: "LinkedIn Medical Professionals",
    description: "Pre-configured template for importing medical professional positions from LinkedIn",
    source: "linkedin",
    category: "healthcare",
    config: JSON.stringify({
      keywords: "radiation oncology medical physicist dosimetrist",
      location: "United States",
    }),
    syncFrequency: 24, // Daily
    isActive: 1,
  },
  {
    name: "ASTRO Career Center",
    description: "Pre-configured template for importing jobs from ASTRO (American Society for Radiation Oncology) Career Center",
    source: "custom",
    category: "healthcare",
    config: JSON.stringify({
      feedUrl: "https://careers.astro.org/jobs/rss",
      selector: "job",
    }),
    syncFrequency: 12, // Twice daily
    isActive: 1,
  },
  {
    name: "Indeed Government Contractor Jobs",
    description: "Pre-configured template for government contractor positions requiring security clearance",
    source: "indeed",
    category: "government",
    config: JSON.stringify({
      query: "medical physicist security clearance OR radiation oncology clearance",
      radius: "100",
      jobType: "fulltime",
    }),
    syncFrequency: 24, // Daily
    isActive: 1,
  },
  {
    name: "LinkedIn Healthcare Leadership",
    description: "Pre-configured template for healthcare leadership and management positions",
    source: "linkedin",
    category: "leadership",
    config: JSON.stringify({
      keywords: "radiation oncology director manager chief medical physicist",
      location: "United States",
    }),
    syncFrequency: 48, // Every 2 days
    isActive: 1,
  },
];

async function seedTemplates() {
  console.log("Seeding job import templates...");
  
  try {
    for (const template of templates) {
      await db.insert(jobImportTemplates).values(template);
      console.log(`✓ Created template: ${template.name}`);
    }
    
    console.log("\n✅ Successfully seeded", templates.length, "job import templates");
    process.exit(0);
  } catch (error) {
    console.error("❌ Error seeding templates:", error);
    process.exit(1);
  }
}

seedTemplates();
