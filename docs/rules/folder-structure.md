# Folder Structure

This document defines where application code and supporting files belong in DAM Portfolio.

## 1. Repository Layout

Keep application source code inside `src/`. Framework configuration and operational resources remain at the repository root.

```text
dam-portofolio/
├── src/
│   ├── app/                  # Next.js routes, layouts, and route handlers
│   ├── components/           # UI grouped by product domain
│   ├── hooks/                # Hooks shared across product domains
│   ├── lib/                  # Application services and integrations
│   ├── styles/               # Global styles and design tokens
│   └── utils/                # Shared pure utilities and seed data
├── db/                       # Ordered SQL migrations
├── docs/
│   └── rules/                # Repository-specific architecture rules
├── public/                   # Public static assets
├── scripts/                  # Migration and maintenance scripts
├── tests/                    # Automated tests
├── .github/                  # CI workflows
├── .vscode/                  # Shared editor settings and extensions
└── configuration files
```

Create `src/types/` only when types genuinely need to be shared across unrelated domains. Do not add it preemptively.

## 2. App Router: `src/app/`

The App Router owns URL structure and route composition.

Put framework entrypoints here, including:

- `page.tsx` and `layout.tsx`.
- `route.ts` for route handlers.
- `error.tsx` and other route-level error boundaries.
- Metadata and platform routes such as `robots.ts`, `sitemap.ts`, and Open Graph image routes.

A route should:

- Load the data required by that route.
- Apply route-level behavior such as authentication and redirects.
- Compose the relevant page-level components.
- Export framework-required metadata and route configuration.

Keep substantial UI, reusable logic, and domain services outside route files. Put UI in the owning component domain and application services in `src/lib/`.

## 3. Domain-Oriented Components: `src/components/`

Do not use `src/components/` as a flat collection of unrelated files. Group components by the product area that owns their behavior.

| Domain folder      | Responsibility                                                          |
| ------------------ | ----------------------------------------------------------------------- |
| `admin-dashboard/` | Protected project management, editor, navigation, and project registry. |
| `admin-login/`     | Admin login interface.                                                  |
| `analytics/`       | Analytics privacy and monitoring UI.                                    |
| `icons/`           | Project-owned icon components.                                          |
| `layout/`          | Site-wide navbar, footer, and layout-related data.                      |
| `projects/`        | Public project listing, cards, detail modal, and project data.          |
| `providers/`       | React context providers.                                                |
| `sections/`        | Public homepage sections and section-specific data.                     |
| `ui/`              | Generic, reusable interface primitives.                                 |

### Domain Ownership

- Put a component in the domain that owns its behavior.
- Keep public project UI in `projects/`. Do not mix it with admin project-management UI.
- Keep homepage sections in `sections/`.
- Keep site-wide navigation and footer components in `layout/`.
- Keep authentication UI in `admin-login/`.
- Keep admin-only UI and workflows in `admin-dashboard/`.
- Do not leave loose component files directly inside `src/components/`. Its root should contain domain folders.

### UI Primitives

`src/components/ui/` is reserved for generic, reusable interface primitives and their subcomponents.

Examples include buttons, cards, dialogs, inputs, selects, sheets, and tables.

- A generic primitive must not depend on portfolio-specific business rules.
- Project-specific dialogs, tables, cards, and forms belong in their owning domain.
- Keep compound primitive parts together when they form one reusable UI system.

Do not put business-specific components in `ui/` simply because they look reusable.

## 4. Feature-Owned Subfolders

Create subfolders inside a domain when they clarify ownership or group a meaningful set of files.

| Subfolder     | Responsibility                                              |
| ------------- | ----------------------------------------------------------- |
| `components/` | Smaller components owned by a parent feature.               |
| `data/`       | Static options, seed data, and feature-owned configuration. |
| `dialogs/`    | Dialogs and dialog-specific forms.                          |
| `gallery/`    | Image gallery UI and behavior.                              |
| `graph/`      | Graph rendering, nodes, edges, and graph-specific helpers.  |
| `groups/`     | Group cards, membership, and group views.                   |
| `hooks/`      | Hooks used only by the owning feature.                      |
| `models/`     | Domain models, parsing, mapping, and transformations.       |
| `sections/`   | Distinct UI sections inside a larger feature.               |
| `types/`      | Types shared by multiple files within that feature.         |

These are available organizational patterns, not folders that every feature must contain. Create only what the feature actually needs.

### Placement Rules

- Keep a component's private props type beside that component.
- Add a feature-level `types/` folder only when multiple files share those types.
- Keep feature-owned data beside the feature, normally in `data/`.
- Keep a hook in the feature folder when only that feature uses it.
- Use `src/hooks/` only when a hook is genuinely shared across separate domains.
- Do not create nested folders for a single file unless they represent an intentional architectural boundary.
- Do not create empty folders for hypothetical future work.

## 5. Shared Application Code

### `src/lib/` — Application Services

Use `lib/` for application-level logic and integrations, not React UI.

Examples:

- Database access and persistence.
- Authentication and session handling.
- Server actions and application services.
- Object-storage integration and image validation.
- SEO helpers.
- Analytics event validation and integrations.

Keep privileged operations and secrets on the server. Mark server-only modules with the appropriate server-only boundary.

Keep cohesive domain operations together. Do not split every related service function into a separate file just to enforce a file-per-function rule.

### `src/hooks/` — Cross-Domain Hooks

Use this folder only when a hook is shared by multiple independent component domains.

If a hook is used only by the admin editor, keep it under the admin editor. If it is only used by public projects, keep it under projects.

### `src/utils/` — Shared Pure Utilities

Use for small, pure, cross-domain utilities and shared seed data.

Do not use it for:

- Feature-specific business logic.
- React components.
- Hooks tied to one domain.
- Server integrations that belong in `lib/`.

### `src/styles/` — Global Styling

Use for global styles, design tokens, and shared styling foundations. Component-specific styling should stay with the component's existing styling approach.

## 6. Repository-Level Resources

| Path       | Responsibility                                     |
| ---------- | -------------------------------------------------- |
| `public/`  | Static files served directly by the application.   |
| `db/`      | Versioned SQL migrations.                          |
| `scripts/` | Operational, migration, and maintenance scripts.   |
| `tests/`   | Automated tests.                                   |
| `docs/`    | Project documentation, decisions, and rules.       |
| `.github/` | CI workflows and repository automation.            |
| `.vscode/` | Shared editor settings and recommended extensions. |

Do not create application source folders beside `src/`.

## 7. Avoid These Structures

Do not introduce these patterns without a documented, concrete reason:

- A second root-level `components/`, `hooks/`, `lib/`, or `utils/` beside `src/`.
- A generic `src/features/` layer that duplicates the existing domain structure.
- Catch-all folders such as `misc/`, `common/`, or `shared/` without clear ownership.
- Duplicate folders for the same domain, such as separate public and admin project components mixed together.
- Empty folders or speculative layers created for possible future features.

The generic `src/features/` layout shown in some engineering references is not the architecture used by this repository. Follow the domain-oriented `src/components/` structure documented here.

## 8. Placement Decision

Before creating a file, use this order:

1. Is it a Next.js route or framework entrypoint? Put it in `src/app/`.
2. Is it UI? Put it under the owning domain in `src/components/`.
3. Is it a generic UI primitive? Put it in `src/components/ui/`.
4. Is it an application service or integration? Put it in `src/lib/`.
5. Is it a hook used by one domain? Keep it with that domain.
6. Is it a hook shared across domains? Put it in `src/hooks/`.
7. Is it a pure utility shared across domains? Consider `src/utils/`.
8. Is it global styling? Put it in `src/styles/`.
9. Is it a migration, script, test, or static asset? Use the corresponding repository-level folder.

Prefer an existing domain over creating a new abstraction.
