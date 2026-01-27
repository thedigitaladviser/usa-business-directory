# USA Business Directory - Project TODO

## Database & Backend
- [x] Create database schema (categories, listings, favorites, reviews)
- [x] Set up tRPC routers for all features
- [x] Implement listing CRUD operations
- [x] Implement category management
- [x] Implement favorites functionality
- [x] Implement reviews system
- [x] Implement search and filtering

## Homepage
- [x] Design and implement hero section with search
- [x] Create category grid with icons
- [x] Build featured/top listings carousel
- [x] Add new listings section
- [x] Create platform benefits section
- [x] Implement footer with links

## Listings
- [x] Create listings browse page with filters
- [x] Implement listing detail page
- [x] Add listing cards with all info
- [x] Implement pagination
- [x] Add sorting options
- [x] Create sidebar with related listings

## User Features
- [x] User dashboard layout
- [x] My listings management
- [x] Create/edit listing form
- [x] Favorites/saved listings page
- [x] User profile settings

## Admin Panel
- [x] Admin dashboard overview
- [x] Manage all listings (approve/reject/delete)
- [x] Manage categories
- [x] Manage users
- [x] View analytics/stats

## Multilingual Support
- [x] Set up i18n infrastructure
- [x] English translations
- [x] Russian translations
- [x] Language switcher component

## UI/UX Improvements
- [x] Modern, clean design system
- [x] Responsive mobile design
- [x] Search autocomplete
- [x] Better category icons
- [x] Loading states and skeletons
- [x] Toast notifications
- [x] Empty states

## Additional Features
- [x] Contact form for listings
- [x] Social sharing buttons
- [x] Map integration for locations
- [x] Image upload for listings

## Documentation
- [x] Create professional README for GitHub repository
- [x] Add MIT LICENSE file
- [x] Create sample business listings (10 across categories)
- [x] Add CONTRIBUTING.md with guidelines

## Bug Fixes
- [x] Fix DialogTitle accessibility error on /listings/create page
- [x] Fix DialogTitle accessibility error on listing detail page (/listings/:id)

## User Role Management
- [x] Update database schema to add moderator role
- [x] Create backend API endpoints for user role management (list, update role, delete)
- [x] Build admin UI panel for managing administrators and moderators
- [x] Add role-based access control for moderators
- [x] Test user role management functionality

## Email Notifications
- [x] Create email notification service for role changes
- [x] Send email when user is promoted to moderator/admin
- [x] Send email when user role is changed or demoted

## Activity Log
- [x] Create activity_logs table in database schema
- [x] Implement backend API for logging and retrieving activities
- [x] Build activity log UI in admin panel
- [x] Log all admin/moderator actions (approvals, rejections, role changes)

## Moderator Dashboard
- [x] Create dedicated moderator dashboard page
- [x] Show pending listings awaiting approval
- [x] Show pending reviews awaiting approval
- [x] Add quick action buttons for approve/reject
