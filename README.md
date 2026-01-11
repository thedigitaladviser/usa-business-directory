# 🏢 USA Business Directory

A nationwide multilingual online business directory platform built with React, Express, and tRPC. Users can browse, search, and submit business listings across all 50 US states with full English and Russian language support.

![Business Directory Screenshot](https://img.shields.io/badge/Status-Production%20Ready-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)
![Node](https://img.shields.io/badge/Node.js-22.x-green)
![React](https://img.shields.io/badge/React-19-blue)

## ✨ Features

### For Users
- **Browse Listings** - Explore businesses across 16 categories including Automotive, Real Estate, Jobs, Healthcare, Legal Services, and more
- **Advanced Search** - Filter by keyword, category, state, and city
- **Multilingual Support** - Full English and Russian language interface
- **User Dashboard** - Manage your listings, view statistics, and track favorites
- **Favorites System** - Save and organize listings you're interested in
- **Reviews & Ratings** - Leave reviews and ratings for businesses

### For Business Owners
- **Free Listing Submission** - Create detailed business listings at no cost
- **Rich Listing Details** - Add descriptions, contact info, pricing, images, and location
- **Listing Management** - Edit, update, or remove your listings anytime
- **Visibility Tracking** - See how many views your listings receive

### For Administrators
- **Admin Dashboard** - Overview of platform statistics
- **Content Moderation** - Approve, reject, or remove listings
- **Category Management** - View and manage business categories
- **User Management** - Monitor platform users

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| **Backend** | Express 4, tRPC 11, Node.js 22 |
| **Database** | MySQL/TiDB with Drizzle ORM |
| **Authentication** | Manus OAuth with JWT sessions |
| **State Management** | TanStack Query (React Query) |
| **Routing** | Wouter |
| **Styling** | Tailwind CSS with custom design system |

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** 22.x or higher
- **pnpm** 10.x or higher (recommended) or npm
- **MySQL** 8.x or compatible database (TiDB, PlanetScale, etc.)

## 🚀 Getting Started

### 1. Clone the Repository

```bash
# Using GitHub CLI
gh repo clone thedigitaladviser/business-directory

# Or using Git
git clone https://github.com/thedigitaladviser/business-directory.git

# Navigate to project directory
cd business-directory
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
# Database
DATABASE_URL=mysql://user:password@host:port/database_name

# Authentication
JWT_SECRET=your-secure-jwt-secret-key
VITE_APP_ID=your-manus-app-id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://manus.im/login

# Owner Information
OWNER_OPEN_ID=your-owner-open-id
OWNER_NAME=Your Name

# API Keys (for Manus platform features)
BUILT_IN_FORGE_API_URL=https://api.manus.im
BUILT_IN_FORGE_API_KEY=your-forge-api-key
VITE_FRONTEND_FORGE_API_KEY=your-frontend-forge-key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im

# App Configuration
VITE_APP_TITLE=USA Business Directory
VITE_APP_LOGO=/logo.svg
```

### 4. Database Setup

Push the database schema to your MySQL database:

```bash
pnpm db:push
```

This will create all necessary tables:
- `users` - User accounts and authentication
- `categories` - Business categories
- `states` - US states
- `cities` - Cities within states
- `listings` - Business listings
- `listingImages` - Images for listings
- `favorites` - User saved listings
- `reviews` - User reviews and ratings

### 5. Seed Initial Data (Optional)

The application comes with a seed script to populate categories and states:

```bash
node scripts/seed.mjs
```

### 6. Run Development Server

```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

```
business-directory/
├── client/                 # Frontend React application
│   ├── public/            # Static assets
│   └── src/
│       ├── components/    # Reusable UI components
│       ├── contexts/      # React contexts (Language, Theme)
│       ├── hooks/         # Custom React hooks
│       ├── lib/           # Utilities and tRPC client
│       └── pages/         # Page components
├── server/                # Backend Express/tRPC server
│   ├── _core/            # Core server infrastructure
│   ├── db.ts             # Database queries
│   ├── routers.ts        # tRPC routers
│   └── storage.ts        # S3 storage helpers
├── drizzle/              # Database schema and migrations
├── shared/               # Shared types and constants
└── scripts/              # Utility scripts
```

## 🔧 Available Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server with hot reload |
| `pnpm build` | Build for production |
| `pnpm start` | Start production server |
| `pnpm test` | Run test suite |
| `pnpm db:push` | Push schema changes to database |
| `pnpm check` | TypeScript type checking |
| `pnpm format` | Format code with Prettier |

## 🌐 Deployment

### Production Build

```bash
# Build the application
pnpm build

# Start production server
pnpm start
```

### Environment Variables for Production

Ensure all environment variables are set in your production environment. For platforms like:

- **Railway/Render**: Add variables in the dashboard
- **Vercel**: Configure in project settings
- **Docker**: Pass via docker-compose or -e flags

### Database Considerations

- Use a managed MySQL service (PlanetScale, TiDB Cloud, AWS RDS)
- Enable SSL for database connections in production
- Run migrations before deploying: `pnpm db:push`

## 📖 Usage Guide

### Creating a Listing

1. Sign in to your account
2. Click **"Add Listing"** in the navigation
3. Fill in the listing details:
   - Title and description
   - Select a category
   - Set pricing (Fixed, Negotiable, Free, or Contact)
   - Add location (State, City, Address)
   - Provide contact information
   - Upload images (optional)
4. Click **"Publish Listing"**
5. Wait for admin approval (listings are moderated)

### Managing Your Listings

1. Go to **Dashboard** from the user menu
2. View your listings under **"My Listings"**
3. Click on any listing to edit or delete
4. Track views and engagement

### Admin Functions

Administrators can access the Admin Dashboard to:

1. **Overview**: View platform statistics
2. **Manage Listings**: Approve, reject, or delete listings
3. **Pending Approval**: Review new submissions
4. **Categories**: View category statistics

To become an admin, update the `role` field in the `users` table to `'admin'`.

### Switching Languages

Click the language selector (EN/RU) in the navigation bar to switch between English and Russian. The preference is saved and persists across sessions.

## 🔒 Security Features

- **JWT-based authentication** with secure HTTP-only cookies
- **Role-based access control** (User/Admin)
- **Input validation** with Zod schemas
- **CSRF protection** via SameSite cookies
- **SQL injection prevention** via Drizzle ORM

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit changes: `git commit -m 'Add your feature'`
4. Push to branch: `git push origin feature/your-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Manus](https://manus.im) platform
- UI components from [shadcn/ui](https://ui.shadcn.com)
- Icons from [Lucide](https://lucide.dev)

## 📧 Support

For questions or support, please open an issue on GitHub or contact the repository owner.

---

**Made with ❤️ in USA**
