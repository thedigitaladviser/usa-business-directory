import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is required');
  process.exit(1);
}

const sampleListings = [
  // Automotive
  {
    title: "Mike's Auto Repair & Service",
    description: "Full-service auto repair shop specializing in domestic and foreign vehicles. ASE certified mechanics with over 20 years of experience. We offer oil changes, brake service, engine diagnostics, transmission repair, and more. Free estimates on all repairs.",
    categorySlug: "automotive",
    stateAbbr: "CA",
    address: "4521 Sunset Blvd, Los Angeles",
    zipCode: "90027",
    phone: "(323) 555-0142",
    email: "mike@mikesautorepair.com",
    website: "https://mikesautorepair.com",
    priceType: "contact",
    isFeatured: true,
  },
  // Real Estate
  {
    title: "Sunshine Realty Group",
    description: "Premier real estate agency serving the greater Miami area. Whether you're buying your first home, selling a property, or investing in real estate, our experienced agents are here to help. Specializing in luxury condos, waterfront properties, and family homes.",
    categorySlug: "real-estate",
    stateAbbr: "FL",
    address: "1200 Brickell Ave, Suite 500, Miami",
    zipCode: "33131",
    phone: "(305) 555-0198",
    email: "info@sunshinerealty.com",
    website: "https://sunshinerealty.com",
    priceType: "contact",
    isFeatured: true,
  },
  // Jobs
  {
    title: "TechTalent Staffing Solutions",
    description: "Leading IT staffing agency connecting top tech talent with innovative companies. We specialize in placing software developers, data scientists, DevOps engineers, and IT managers. Contract, contract-to-hire, and permanent placements available.",
    categorySlug: "jobs",
    stateAbbr: "TX",
    address: "500 W 2nd St, Suite 1900, Austin",
    zipCode: "78701",
    phone: "(512) 555-0167",
    email: "careers@techtalent.com",
    website: "https://techtalentstaffing.com",
    priceType: "free",
    isFeatured: false,
  },
  // Healthcare
  {
    title: "Family Care Medical Center",
    description: "Comprehensive family medicine practice providing primary care for patients of all ages. Services include annual physicals, vaccinations, chronic disease management, pediatric care, and women's health. Most insurance plans accepted. Same-day appointments available.",
    categorySlug: "healthcare",
    stateAbbr: "NY",
    address: "350 Fifth Avenue, 21st Floor, New York",
    zipCode: "10118",
    phone: "(212) 555-0134",
    email: "appointments@familycaremc.com",
    website: "https://familycaremedical.com",
    priceType: "contact",
    isFeatured: true,
  },
  // Legal Services
  {
    title: "Johnson & Associates Law Firm",
    description: "Experienced attorneys specializing in immigration law, family law, and personal injury cases. We provide compassionate legal representation with a focus on achieving the best outcomes for our clients. Free initial consultation. Se habla español. Говорим по-русски.",
    categorySlug: "legal",
    stateAbbr: "IL",
    address: "233 S Wacker Dr, Suite 8400, Chicago",
    zipCode: "60606",
    phone: "(312) 555-0189",
    email: "contact@johnsonlawfirm.com",
    website: "https://johnsonassociateslaw.com",
    priceType: "contact",
    isFeatured: false,
  },
  // Insurance
  {
    title: "SecureLife Insurance Agency",
    description: "Independent insurance agency offering auto, home, life, and business insurance from top-rated carriers. We shop multiple companies to find you the best coverage at competitive rates. Licensed in all 50 states. Get a free quote today!",
    categorySlug: "insurance",
    stateAbbr: "AZ",
    address: "2901 N Central Ave, Suite 1200, Phoenix",
    zipCode: "85012",
    phone: "(602) 555-0156",
    email: "quotes@securelifeins.com",
    website: "https://securelifeinsurance.com",
    priceType: "free",
    isFeatured: true,
  },
  // Services
  {
    title: "CleanPro Janitorial Services",
    description: "Professional commercial and residential cleaning services. We offer daily, weekly, and monthly cleaning programs tailored to your needs. Services include office cleaning, carpet cleaning, window washing, and post-construction cleanup. Bonded and insured.",
    categorySlug: "services",
    stateAbbr: "WA",
    address: "1420 5th Ave, Suite 2200, Seattle",
    zipCode: "98101",
    phone: "(206) 555-0123",
    email: "service@cleanprojanitorial.com",
    website: "https://cleanprojanitorial.com",
    priceType: "negotiable",
    price: 150,
    isFeatured: false,
  },
  // Restaurants & Food
  {
    title: "Bella Italia Ristorante",
    description: "Authentic Italian cuisine in the heart of Boston's North End. Family recipes passed down through generations. Fresh pasta made daily, wood-fired pizzas, and an extensive wine list. Private dining room available for events. Reservations recommended.",
    categorySlug: "food",
    stateAbbr: "MA",
    address: "287 Hanover St, Boston",
    zipCode: "02113",
    phone: "(617) 555-0178",
    email: "reservations@bellaitalia.com",
    website: "https://bellaitaliaborston.com",
    priceType: "fixed",
    price: 45,
    isFeatured: true,
  },
  // Beauty & Wellness
  {
    title: "Serenity Spa & Wellness Center",
    description: "Luxury day spa offering massage therapy, facials, body treatments, and nail services. Our skilled therapists create personalized experiences to help you relax and rejuvenate. Gift certificates available. Member discounts on all services.",
    categorySlug: "beauty",
    stateAbbr: "NV",
    address: "3600 Las Vegas Blvd S, Las Vegas",
    zipCode: "89109",
    phone: "(702) 555-0145",
    email: "book@serenityspa.com",
    website: "https://serenityspalv.com",
    priceType: "fixed",
    price: 120,
    isFeatured: false,
  },
  // Education
  {
    title: "Excel Learning Academy",
    description: "Private tutoring and test preparation services for students K-12 and college. SAT, ACT, GRE, and GMAT prep courses with proven results. One-on-one tutoring in math, science, English, and foreign languages. Online and in-person sessions available.",
    categorySlug: "education",
    stateAbbr: "GA",
    address: "3424 Peachtree Rd NE, Suite 1500, Atlanta",
    zipCode: "30326",
    phone: "(404) 555-0112",
    email: "enroll@excellearning.com",
    website: "https://excellearningacademy.com",
    priceType: "fixed",
    price: 75,
    isFeatured: false,
  },
];

async function seedListings() {
  const connection = await mysql.createConnection(DATABASE_URL);
  
  try {
    console.log('🌱 Starting to seed sample listings...\n');
    
    // Get categories
    const [categories] = await connection.execute('SELECT id, slug FROM categories');
    const categoryMap = new Map(categories.map(c => [c.slug, c.id]));
    
    // Get states
    const [states] = await connection.execute('SELECT id, abbreviation FROM states');
    const stateMap = new Map(states.map(s => [s.abbreviation, s.id]));
    
    // Get or create a demo user (use the first admin user or create one)
    const [users] = await connection.execute('SELECT id FROM users WHERE role = "admin" LIMIT 1');
    let userId;
    
    if (users.length > 0) {
      userId = users[0].id;
    } else {
      // Use user ID 1 if exists, otherwise we'll need to handle this
      const [anyUser] = await connection.execute('SELECT id FROM users LIMIT 1');
      if (anyUser.length > 0) {
        userId = anyUser[0].id;
      } else {
        console.log('⚠️  No users found. Please create a user first by logging in.');
        return;
      }
    }
    
    console.log(`Using user ID: ${userId} for listings\n`);
    
    let successCount = 0;
    
    for (const listing of sampleListings) {
      const categoryId = categoryMap.get(listing.categorySlug);
      const stateId = stateMap.get(listing.stateAbbr);
      
      if (!categoryId) {
        console.log(`⚠️  Category not found: ${listing.categorySlug}`);
        continue;
      }
      
      if (!stateId) {
        console.log(`⚠️  State not found: ${listing.stateAbbr}`);
        continue;
      }
      
      // Check if listing already exists
      const [existing] = await connection.execute(
        'SELECT id FROM listings WHERE title = ? AND userId = ?',
        [listing.title, userId]
      );
      
      if (existing.length > 0) {
        console.log(`⏭️  Skipping existing: ${listing.title}`);
        continue;
      }
      
      await connection.execute(
        `INSERT INTO listings (
          userId, categoryId, stateId, title, description,
          address, zipCode, phone, email, website, priceType, price,
          status, isFeatured, viewCount, createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, 0, NOW(), NOW())`,
        [
          userId,
          categoryId,
          stateId,
          listing.title,
          listing.description,
          listing.address,
          listing.zipCode,
          listing.phone,
          listing.email,
          listing.website,
          listing.priceType,
          listing.price || null,
          listing.isFeatured ? 1 : 0,
        ]
      );
      
      console.log(`✅ Created: ${listing.title}`);
      successCount++;
    }
    
    console.log(`\n🎉 Successfully created ${successCount} sample listings!`);
    
    console.log('\n✅ All done!');
    
  } catch (error) {
    console.error('❌ Error seeding listings:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seedListings().catch(console.error);
