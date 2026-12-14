# DAM.DEV — Personal Developer Portfolio

[![Production](https://img.shields.io/badge/production-adamandp.com-black?style=flat-square&logo=vercel)](https://adamandp.com)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)

A personal developer portfolio and project management platform. The public website presents my profile and work; a protected admin application manages project content, visibility, images, and project relationships.

- **Production:** [https://adamandp.com](https://adamandp.com)
- **Repository:** [adamandp/dam-portofolio](https://github.com/adamandp/dam-portofolio)

## Contents

- [Features](#features)
- [Technology](#technology)
- [Architecture](#architecture)
- [Project Rules](#project-rules)
- [Getting Started](#getting-started)
- [Environment Variables](#environment-variables)
- [Database](#database)
- [Development Standards](#development-standards)
- [Verification](#verification)
- [Deployment](#deployment)
- [Visitor Analytics](#visitor-analytics)

## Features

### Public Portfolio

- Responsive personal portfolio with profile, skills, projects, and contact sections.
- Project listing backed by PostgreSQL.
- Dedicated project detail routes with metadata and structured data.
- Project images served from S3-compatible object storage.
- Light and dark themes.
- Search-engine metadata, sitemap, robots rules, and Open Graph images.

### Admin Application

- Protected admin login integrated with the Accounts Service.
- Project library for creating, editing, publishing, unpublishing, and organizing projects.
- Project image upload and gallery management.
- Project registry for grouping applications and services.
- Dependency relationships between registered projects.
- Group-level base URLs and project-specific base paths.
- Responsive admin dashboard and editor.

### Platform

- PostgreSQL for project and registry data.
- S3-compatible object storage for project images.
- Privacy-aware browser analytics through Grafana Faro.
- Docker support using the Next.js standalone output.
- Automated formatting, linting, type checking, and tests.

## Technology

| Area              | Technology                              |
| ----------------- | --------------------------------------- |
| Framework         | Next.js 16 App Router                   |
| UI                | React 19, TypeScript                    |
| Styling           | Tailwind CSS 4                          |
| UI primitives     | Base UI and project-owned components    |
| Animation         | Motion                                  |
| Icons             | Lucide React                            |
| Theme             | next-themes                             |
| Database          | PostgreSQL through `pg`                 |
| Object storage    | S3-compatible storage through MinIO SDK |
| Authentication    | External Accounts Service               |
| Browser telemetry | Grafana Faro Web SDK                    |
| Package manager   | pnpm                                    |
| Formatting        | Prettier                                |
| Linting           | ESLint                                  |

## Architecture

Application source code lives in `src/`. The repository uses a **domain-oriented component structure**: components are grouped by the part of the product they belong to, then organized by their responsibility.

The Next.js App Router stays responsible for routing and page composition. UI belongs in `components/`; server-side integrations and application services belong in `lib/`; cross-feature hooks belong in `hooks/`.

**Repository-specific rule:** The shared [Web Engineering Standard](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/WEB_STANDARD.md) contains generic architecture examples, including a possible `src/features/` layout. DAM Portfolio intentionally uses domain folders under `src/components/` instead. Follow the [project rules](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/rules/README.md) for actual folder placement.

### Repository Structure

```text
dam-portofolio/
├── src/
│   ├── app/                         # Next.js routes, layouts, metadata, route handlers
│   ├── components/                  # UI grouped by product domain
│   │   ├── admin-dashboard/         # Protected admin dashboard
│   │   │   ├── admin-dashboard.tsx  # Dashboard entry component
│   │   │   ├── project-registry.tsx # Registry entry point
│   │   │   ├── editor/
│   │   │   │   ├── components/      # Editor-only UI components
│   │   │   │   ├── gallery/         # Image gallery editor
│   │   │   │   ├── hooks/           # Editor-only hooks
│   │   │   │   ├── sections/        # Editor form sections
│   │   │   │   └── types/           # Editor-specific shared types
│   │   │   ├── models/              # Project models and transformations
│   │   │   ├── navigation/          # Admin navigation and session UI
│   │   │   ├── projects/            # Project library, table, stats, dialogs
│   │   │   └── registry/
│   │   │       ├── defaults/        # Initial registry values
│   │   │       ├── dependencies/    # Dependency-related UI
│   │   │       ├── dialogs/         # Registry dialogs and forms
│   │   │       ├── graph/           # Registry graph and map rendering
│   │   │       ├── groups/          # Group and membership UI
│   │   │       ├── hooks/           # Registry-specific hooks
│   │   │       └── types/           # Registry-specific shared types
│   │   ├── admin-login/             # Admin login interface
│   │   ├── analytics/               # Analytics and monitoring components
│   │   ├── icons/                   # Project-owned icon components
│   │   ├── layout/                  # Navbar, footer, and layout data
│   │   │   └── data/
│   │   ├── projects/                # Public project listing and detail UI
│   │   │   ├── data/                # Project feature data
│   │   │   └── modal/               # Project detail modal and subcomponents
│   │   ├── providers/                # React context providers
│   │   ├── sections/                 # Public homepage sections
│   │   │   └── data/                # Section-specific data
│   │   └── ui/                      # Reusable low-level UI primitives
│   │       ├── *.tsx                # Primitive components and variants
│   │       ├── card/
│   │       ├── dialog/
│   │       ├── select/
│   │       ├── sheet/
│   │       └── table/
│   ├── hooks/                       # Hooks shared across features
│   ├── lib/                         # Application services and integrations
│   │   └── analytics/
│   │       └── faro/
│   ├── styles/                      # Global styles and design tokens
│   └── utils/                       # Shared pure utilities and seed data
├── db/                              # Ordered SQL migrations
├── public/                          # Public static assets
├── scripts/                         # Database and storage maintenance scripts
├── tests/                           # Automated tests
├── .github/                         # CI workflows
├── .vscode/                         # Shared editor settings and extensions
├── Dockerfile
├── package.json
├── pnpm-lock.yaml
├── prettier.config.mjs
├── eslint.config.mjs
├── tsconfig.json
└── README.md
```

The tree describes the current source ownership. Add new folders only when there is a real responsibility to organize; do not create empty or speculative layers.

## Project Rules

Detailed repository-specific rules are maintained in the central [DAM Portfolio documentation](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/README.md).

- [Folder structure](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/rules/folder-structure.md): where routes, components, hooks, services, and shared files belong.
- [Component boundaries](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/rules/component-boundaries.md): one component per file, props types, helper extraction, hooks, and file-size guidance.
- [Naming and imports](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/rules/naming-and-imports.md): naming conventions, source imports, and good/bad structure examples.
- [Click outside & unsaved changes](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/rules/click-outside-and-unsaved-changes.md): dismissal behavior, dirty state, confirmation, and English error messages.

Read these rules before adding, moving, or refactoring application files. They define DAM Portfolio's actual domain-oriented structure and take precedence over generic folder examples in the shared engineering standard.

## Getting Started

### Requirements

- Node.js 24 (matches the repository CI environment).
- pnpm 10.33.0 (declared in `package.json`).
- The Dockerfile currently uses Node 20 Alpine images.
- PostgreSQL database.
- S3-compatible object storage for project image uploads and delivery.
- An accessible Accounts Service for admin authentication.

### Install

```bash
git clone https://github.com/adamandp/dam-portofolio.git
cd dam-portofolio
pnpm install
```

Configure the required environment variables, then run the development server:

```bash
pnpm dev
```

The application is available at [http://localhost:3000](http://localhost:3000).

## Environment Variables

Create a local `.env.local` file. Environment files are ignored by Git and must never be committed.

| Variable                          | Required | Purpose                                                                                       |
| --------------------------------- | -------- | --------------------------------------------------------------------------------------------- |
| `DATABASE_URL`                    | Yes      | PostgreSQL connection string for project and registry data.                                   |
| `PORTFOLIO_STORAGE_ENDPOINT`      | Yes      | S3-compatible object-storage endpoint.                                                        |
| `PORTFOLIO_STORAGE_REGION`        | Yes      | Object-storage region.                                                                        |
| `PORTFOLIO_STORAGE_BUCKET`        | Yes      | Bucket used for portfolio images.                                                             |
| `PORTFOLIO_STORAGE_ACCESS_KEY`    | Yes      | Object-storage access key.                                                                    |
| `PORTFOLIO_STORAGE_SECRET_KEY`    | Yes      | Object-storage secret key.                                                                    |
| `ACCOUNTS_SERVICE_URL`            | No       | Accounts Service base URL. Defaults to `https://dam-portofolio-as.vercel.app`.                |
| `NEXT_PUBLIC_FARO_ENABLED`        | No       | Set to `true` at build time to enable the browser analytics SDK on eligible production pages. |
| `GOOGLE_SITE_VERIFICATION`        | No       | Google Search Console site verification token.                                                |
| `PORTFOLIO_PLAYGROUND`            | No       | Enables playground-specific behavior when set to `1`.                                         |
| `PORTFOLIO_PUBLIC_STORAGE_ORIGIN` | No       | Playground public storage origin override.                                                    |
| `PORTFOLIO_INSECURE_HTTP_PREVIEW` | No       | Set to `1` only for an explicitly configured HTTP preview environment.                        |
| `PORTFOLIO_BUILD_STAGING`         | No       | Uses a separate Next.js build output directory when set to `1`.                               |
| `VERCEL_ENV`                      | Platform | Supplied by Vercel to identify the deployment environment.                                    |

The five `PORTFOLIO_STORAGE_*` variables are read when the storage integration is initialized. Configure them in every environment that builds or runs code importing that integration.

Never expose database credentials, Accounts Service secrets, or object-storage credentials through `NEXT_PUBLIC_*` variables.

## Database

SQL migrations are stored in `db/` and are applied in version order.

```bash
pnpm db:migrate
```

The migration command requires `DATABASE_URL`. It applies the portfolio schema and registry migrations and seeds the initial project records from the repository's static project data.

Before running migrations against a production database:

1. Confirm the target database and environment.
2. Take and verify a database backup.
3. Review the pending SQL migrations.
4. Run the migration and verify the resulting schema and records.

### Object Storage Audit

The storage audit is read-only. It compares image references in the configured database with objects under the portfolio `projects/` prefix.

```bash
node scripts/audit-storage.mts
```

It requires database and object-storage read credentials. Review the report before taking any cleanup action. If a bucket is shared by multiple environments or databases, one database is not a complete reference source; never delete objects based only on a single-database audit.

## Development Standards

The detailed engineering rules are maintained in the central [Web Engineering Standard](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/WEB_STANDARD.md). That document covers TypeScript, React and Next.js, component boundaries, APIs, security, accessibility, testing, formatting, and delivery.

### Formatting

Prettier is the formatting authority. The repository includes VS Code settings for:

- Format on save.
- Format on paste and format on type.
- Auto-save after a one-second delay.
- Two-space indentation and LF line endings.

Install the recommended Prettier VS Code extension if it is not already installed. Formatting should happen automatically while editing; `pnpm format` is available for formatting the repository manually.

### Component Rules — Quick Reference

1. One React component function per component file.
2. Keep only that component's props types/interfaces alongside it.
3. Extract reusable functions, hooks, and data into dedicated modules.
4. Group components by domain and then by responsibility.
5. Keep feature-specific hooks, types, and data inside the owning feature.
6. Keep generic UI primitives in `components/ui/`.
7. Keep `app/` focused on routes and composition.
8. Do not leave loose component files in the root of `components/`.
9. Avoid catch-all folders and speculative abstractions.
10. Preserve behavior when moving or refactoring files.

## Verification

Run the relevant checks before committing:

```bash
pnpm format:check
pnpm lint
pnpm exec next typegen
pnpm typecheck
pnpm test
pnpm build
```

The GitHub Actions workflow runs formatting checks, tests, ESLint, Next.js type generation, and TypeScript type checking on pushes and pull requests.

A production build also needs the environment required by the modules included in the build. A successful type check does not replace a production build.

## Deployment

### Vercel

- Production canonical URL: `https://adamandp.com`.
- Production is indexable; preview and playground environments are configured as noindex.
- The application exposes `/robots.txt`, `/sitemap.xml`, project detail routes, and Open Graph metadata.
- Configure database, Accounts Service, and object-storage environment variables in the deployment environment.
- Configure `NEXT_PUBLIC_FARO_ENABLED=true` at build time only where production visitor analytics should run.

After a production release, verify the homepage, representative project detail pages, admin login, project editing, image delivery, and registry behavior. Submit the sitemap in Google Search Console after verifying domain ownership. Search indexing and ranking are not guaranteed.

### Docker

The Dockerfile uses Next.js standalone output. Its builder stage runs `pnpm build`, so the required build-time configuration must be provided securely. The running container also needs its runtime environment variables.

```bash
docker build -t dam-portofolio .
docker run --env-file .env.local -p 3000:3000 dam-portofolio
```

The current Dockerfile does not define build arguments or BuildKit secret mounts. Configure a secure build pipeline before using it with production credentials; do not bake secrets into the image or commit the environment file.

## Visitor Analytics

Dashboard: [Portfolio Visitor Analytics](https://grafana.adamandp.com/d/visitor-analytics/portfolio-analytics)

Browser telemetry uses Grafana Faro and the centralized pipeline:

```text
Browser
  → Faro Web SDK
  → Cloudflare / Nginx
  → Grafana Alloy
  → Loki
  → Grafana
```

Analytics are limited to eligible canonical public pages. The browser SDK respects Do Not Track, Global Privacy Control, and the site's analytics opt-out preference. Preview and development environments remain disabled.

The event pipeline validates and normalizes visitor events before they are stored. Raw referrer URLs, account data, tokens, full error messages, and stack traces must not be sent as visitor telemetry.

## Contributing

Keep changes focused and reviewable.

- Follow [Conventional Commits](https://www.conventionalcommits.org/).
- Use `feat`, `fix`, `refactor`, `style`, `test`, `docs`, or `chore` prefixes.
- Update documentation when architecture, environment variables, or operational behavior changes.
- Do not commit secrets, local environment files, generated build output, or unrelated editor state.
- Do not claim checks have passed unless they were actually run.
