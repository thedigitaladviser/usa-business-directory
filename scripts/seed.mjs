import mysql from "mysql2/promise";

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error("DATABASE_URL is required");
  process.exit(1);
}

const connection = await mysql.createConnection(DATABASE_URL);

// US States data
const statesData = [
  { name: "Alabama", abbreviation: "AL" },
  { name: "Alaska", abbreviation: "AK" },
  { name: "Arizona", abbreviation: "AZ" },
  { name: "Arkansas", abbreviation: "AR" },
  { name: "California", abbreviation: "CA" },
  { name: "Colorado", abbreviation: "CO" },
  { name: "Connecticut", abbreviation: "CT" },
  { name: "Delaware", abbreviation: "DE" },
  { name: "District of Columbia", abbreviation: "DC" },
  { name: "Florida", abbreviation: "FL" },
  { name: "Georgia", abbreviation: "GA" },
  { name: "Hawaii", abbreviation: "HI" },
  { name: "Idaho", abbreviation: "ID" },
  { name: "Illinois", abbreviation: "IL" },
  { name: "Indiana", abbreviation: "IN" },
  { name: "Iowa", abbreviation: "IA" },
  { name: "Kansas", abbreviation: "KS" },
  { name: "Kentucky", abbreviation: "KY" },
  { name: "Louisiana", abbreviation: "LA" },
  { name: "Maine", abbreviation: "ME" },
  { name: "Maryland", abbreviation: "MD" },
  { name: "Massachusetts", abbreviation: "MA" },
  { name: "Michigan", abbreviation: "MI" },
  { name: "Minnesota", abbreviation: "MN" },
  { name: "Mississippi", abbreviation: "MS" },
  { name: "Missouri", abbreviation: "MO" },
  { name: "Montana", abbreviation: "MT" },
  { name: "Nebraska", abbreviation: "NE" },
  { name: "Nevada", abbreviation: "NV" },
  { name: "New Hampshire", abbreviation: "NH" },
  { name: "New Jersey", abbreviation: "NJ" },
  { name: "New Mexico", abbreviation: "NM" },
  { name: "New York", abbreviation: "NY" },
  { name: "North Carolina", abbreviation: "NC" },
  { name: "North Dakota", abbreviation: "ND" },
  { name: "Ohio", abbreviation: "OH" },
  { name: "Oklahoma", abbreviation: "OK" },
  { name: "Oregon", abbreviation: "OR" },
  { name: "Pennsylvania", abbreviation: "PA" },
  { name: "Rhode Island", abbreviation: "RI" },
  { name: "South Carolina", abbreviation: "SC" },
  { name: "South Dakota", abbreviation: "SD" },
  { name: "Tennessee", abbreviation: "TN" },
  { name: "Texas", abbreviation: "TX" },
  { name: "Utah", abbreviation: "UT" },
  { name: "Vermont", abbreviation: "VT" },
  { name: "Virginia", abbreviation: "VA" },
  { name: "Washington", abbreviation: "WA" },
  { name: "West Virginia", abbreviation: "WV" },
  { name: "Wisconsin", abbreviation: "WI" },
  { name: "Wyoming", abbreviation: "WY" },
];

// Categories data with English and Russian names
const categoriesData = [
  { nameEn: "Automotive", nameRu: "Автомобили", slug: "automotive", icon: "Car", sortOrder: 1 },
  { nameEn: "Real Estate", nameRu: "Недвижимость", slug: "real-estate", icon: "Home", sortOrder: 2 },
  { nameEn: "Jobs", nameRu: "Работа", slug: "jobs", icon: "Briefcase", sortOrder: 3 },
  { nameEn: "Services", nameRu: "Услуги", slug: "services", icon: "Wrench", sortOrder: 4 },
  { nameEn: "Healthcare", nameRu: "Медицина", slug: "healthcare", icon: "Heart", sortOrder: 5 },
  { nameEn: "Legal Services", nameRu: "Юридические услуги", slug: "legal", icon: "Scale", sortOrder: 6 },
  { nameEn: "Insurance", nameRu: "Страхование", slug: "insurance", icon: "Shield", sortOrder: 7 },
  { nameEn: "Finance & Taxes", nameRu: "Финансы и налоги", slug: "finance", icon: "DollarSign", sortOrder: 8 },
  { nameEn: "Education", nameRu: "Образование", slug: "education", icon: "GraduationCap", sortOrder: 9 },
  { nameEn: "Beauty & Wellness", nameRu: "Красота и здоровье", slug: "beauty", icon: "Sparkles", sortOrder: 10 },
  { nameEn: "Restaurants & Food", nameRu: "Рестораны и еда", slug: "food", icon: "UtensilsCrossed", sortOrder: 11 },
  { nameEn: "Shopping", nameRu: "Покупки", slug: "shopping", icon: "ShoppingBag", sortOrder: 12 },
  { nameEn: "Entertainment", nameRu: "Развлечения", slug: "entertainment", icon: "Music", sortOrder: 13 },
  { nameEn: "Travel & Tourism", nameRu: "Путешествия", slug: "travel", icon: "Plane", sortOrder: 14 },
  { nameEn: "Community", nameRu: "Сообщество", slug: "community", icon: "Users", sortOrder: 15 },
  { nameEn: "Documents", nameRu: "Документы", slug: "documents", icon: "FileText", sortOrder: 16 },
];

async function seed() {
  console.log("🌱 Starting seed...");

  // Seed states
  console.log("📍 Seeding states...");
  for (let i = 0; i < statesData.length; i++) {
    const state = statesData[i];
    await connection.execute(
      `INSERT IGNORE INTO states (name, abbreviation, sortOrder) VALUES (?, ?, ?)`,
      [state.name, state.abbreviation, i + 1]
    );
  }
  console.log(`✅ Seeded ${statesData.length} states`);

  // Seed categories
  console.log("📁 Seeding categories...");
  for (const category of categoriesData) {
    await connection.execute(
      `INSERT IGNORE INTO categories (nameEn, nameRu, slug, icon, sortOrder, isActive) VALUES (?, ?, ?, ?, ?, true)`,
      [category.nameEn, category.nameRu, category.slug, category.icon, category.sortOrder]
    );
  }
  console.log(`✅ Seeded ${categoriesData.length} categories`);

  console.log("🎉 Seed completed!");
  await connection.end();
}

seed().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
