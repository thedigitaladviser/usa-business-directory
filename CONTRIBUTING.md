# Contributing to USA Business Directory

First off, thank you for considering contributing to USA Business Directory! It's people like you that make this platform a great tool for connecting businesses with customers across the United States.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [How Can I Contribute?](#how-can-i-contribute)
- [Development Workflow](#development-workflow)
- [Style Guidelines](#style-guidelines)
- [Commit Messages](#commit-messages)
- [Pull Request Process](#pull-request-process)

## Code of Conduct

This project and everyone participating in it is governed by our commitment to providing a welcoming and inclusive environment. By participating, you are expected to uphold this standard. Please report unacceptable behavior to the repository maintainers.

### Our Standards

- Use welcoming and inclusive language
- Be respectful of differing viewpoints and experiences
- Gracefully accept constructive criticism
- Focus on what is best for the community
- Show empathy towards other community members

## Getting Started

### Prerequisites

Before you begin, ensure you have:

- Node.js 22.x or higher
- pnpm 10.x or higher
- MySQL 8.x or compatible database
- Git installed and configured

### Setting Up Your Development Environment

1. **Fork the repository** on GitHub

2. **Clone your fork locally:**
   ```bash
   git clone https://github.com/YOUR-USERNAME/business-directory.git
   cd business-directory
   ```

3. **Add the upstream remote:**
   ```bash
   git remote add upstream https://github.com/thedigitaladviser/business-directory.git
   ```

4. **Install dependencies:**
   ```bash
   pnpm install
   ```

5. **Set up environment variables:**
   ```bash
   cp .env.example .env
   # Edit .env with your local configuration
   ```

6. **Set up the database:**
   ```bash
   pnpm db:push
   ```

7. **Start the development server:**
   ```bash
   pnpm dev
   ```

## How Can I Contribute?

### Reporting Bugs

Before creating bug reports, please check existing issues to avoid duplicates. When you create a bug report, include as many details as possible:

**Bug Report Template:**

```markdown
**Describe the bug**
A clear and concise description of what the bug is.

**To Reproduce**
Steps to reproduce the behavior:
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

**Expected behavior**
A clear description of what you expected to happen.

**Screenshots**
If applicable, add screenshots to help explain your problem.

**Environment:**
- OS: [e.g., Windows 11, macOS 14]
- Browser: [e.g., Chrome 120, Firefox 121]
- Node.js version: [e.g., 22.0.0]

**Additional context**
Add any other context about the problem here.
```

### Suggesting Enhancements

Enhancement suggestions are tracked as GitHub issues. When creating an enhancement suggestion, include:

- **Use a clear and descriptive title**
- **Provide a detailed description** of the suggested enhancement
- **Explain why this enhancement would be useful** to most users
- **List any alternative solutions** you've considered

### Your First Code Contribution

Unsure where to begin? Look for issues labeled:

- `good first issue` - Simple issues for newcomers
- `help wanted` - Issues that need community help
- `documentation` - Documentation improvements

## Development Workflow

### Branch Naming Convention

Use descriptive branch names following this pattern:

| Type | Pattern | Example |
|------|---------|---------|
| Feature | `feature/description` | `feature/add-email-notifications` |
| Bug Fix | `fix/description` | `fix/listing-search-error` |
| Documentation | `docs/description` | `docs/update-api-guide` |
| Refactor | `refactor/description` | `refactor/optimize-queries` |

### Development Process

1. **Create a new branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** following our style guidelines

3. **Write or update tests** for your changes

4. **Run the test suite:**
   ```bash
   pnpm test
   ```

5. **Run type checking:**
   ```bash
   pnpm check
   ```

6. **Format your code:**
   ```bash
   pnpm format
   ```

## Style Guidelines

### TypeScript/JavaScript

- Use TypeScript for all new code
- Use functional components with hooks for React
- Prefer `const` over `let`; avoid `var`
- Use meaningful variable and function names
- Add JSDoc comments for public functions

```typescript
// ✅ Good
const getUserListings = async (userId: number): Promise<Listing[]> => {
  // Implementation
};

// ❌ Bad
const get = async (id) => {
  // Implementation
};
```

### React Components

- Use functional components with TypeScript
- Place component files in appropriate directories
- Use shadcn/ui components when available
- Follow the existing component patterns

```tsx
// ✅ Good
interface ListingCardProps {
  listing: Listing;
  onFavorite?: (id: number) => void;
}

export function ListingCard({ listing, onFavorite }: ListingCardProps) {
  // Component implementation
}
```

### CSS/Styling

- Use Tailwind CSS utility classes
- Follow the existing design system tokens
- Maintain responsive design (mobile-first)
- Use semantic color variables from the theme

```tsx
// ✅ Good - Using Tailwind utilities
<div className="bg-card text-card-foreground rounded-lg p-4 shadow-sm">

// ❌ Bad - Inline styles or arbitrary values
<div style={{ backgroundColor: '#fff', padding: '16px' }}>
```

### Database Changes

- Add new tables/columns in `drizzle/schema.ts`
- Create corresponding query helpers in `server/db.ts`
- Run `pnpm db:push` to apply changes
- Document schema changes in your PR

### tRPC Procedures

- Use `publicProcedure` for public endpoints
- Use `protectedProcedure` for authenticated endpoints
- Validate inputs with Zod schemas
- Return typed responses

```typescript
// ✅ Good
myProcedure: protectedProcedure
  .input(z.object({
    id: z.number(),
    title: z.string().min(1).max(200),
  }))
  .mutation(async ({ ctx, input }) => {
    // Implementation with proper typing
  }),
```

## Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

### Format

```
<type>(<scope>): <description>

[optional body]

[optional footer(s)]
```

### Types

| Type | Description |
|------|-------------|
| `feat` | A new feature |
| `fix` | A bug fix |
| `docs` | Documentation only changes |
| `style` | Code style changes (formatting, etc.) |
| `refactor` | Code change that neither fixes a bug nor adds a feature |
| `perf` | Performance improvement |
| `test` | Adding or updating tests |
| `chore` | Maintenance tasks |

### Examples

```bash
# Feature
feat(listings): add image gallery to listing detail page

# Bug fix
fix(search): resolve pagination issue when filtering by category

# Documentation
docs(readme): add deployment instructions for Railway

# Refactor
refactor(db): optimize listing queries with proper indexes
```

## Pull Request Process

### Before Submitting

1. **Update your branch** with the latest upstream changes:
   ```bash
   git fetch upstream
   git rebase upstream/main
   ```

2. **Ensure all tests pass:**
   ```bash
   pnpm test
   ```

3. **Verify type checking:**
   ```bash
   pnpm check
   ```

4. **Format your code:**
   ```bash
   pnpm format
   ```

### PR Template

When opening a PR, use this template:

```markdown
## Description
Brief description of the changes.

## Type of Change
- [ ] Bug fix (non-breaking change that fixes an issue)
- [ ] New feature (non-breaking change that adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to change)
- [ ] Documentation update

## How Has This Been Tested?
Describe the tests you ran to verify your changes.

## Checklist
- [ ] My code follows the project's style guidelines
- [ ] I have performed a self-review of my code
- [ ] I have commented my code, particularly in hard-to-understand areas
- [ ] I have made corresponding changes to the documentation
- [ ] My changes generate no new warnings
- [ ] I have added tests that prove my fix is effective or that my feature works
- [ ] New and existing unit tests pass locally with my changes

## Screenshots (if applicable)
Add screenshots to demonstrate UI changes.
```

### Review Process

1. A maintainer will review your PR
2. Address any requested changes
3. Once approved, a maintainer will merge your PR

### After Your PR is Merged

- Delete your branch
- Pull the latest changes from upstream
- Celebrate your contribution! 🎉

## Questions?

Feel free to open an issue with the `question` label if you have any questions about contributing.

---

Thank you for contributing to USA Business Directory! 🙏
