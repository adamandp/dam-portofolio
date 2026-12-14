# Web Engineering Standard

A reusable baseline for Adam's web applications. Use it across frontend projects unless a repository documents a justified, project-specific exception.

The goal is readable, predictable, maintainable software—not abstraction for its own sake.

## 1. Engineering principles

1. Prefer simple, explicit code over clever or overly generic abstractions.
2. Keep responsibilities separated by route, feature, and shared infrastructure.
3. Preserve existing behavior when refactoring. Structural changes must not silently change business logic.
4. Make data flow, authorization, and side effects easy to trace.
5. Optimize for maintainability first; optimize performance using evidence.
6. Use English for code, identifiers, filenames, comments, and technical documentation.
7. Do not add a dependency when a small, well-tested implementation or an existing dependency is sufficient.

## 2. Default web stack

Use the stack that fits the project. For React applications, the default preference is:

- TypeScript with strict type checking.
- React and Next.js App Router, or Vite when server rendering is not needed.
- Tailwind CSS for utility styling; use the project's existing component system.
- shadcn/ui and accessible primitives where they fit the design.
- TanStack Query for remote/server state when client-side data synchronization is needed.
- Zustand or Redux Toolkit only for genuinely shared client state.
- ESLint for correctness and code-quality rules.
- Prettier for formatting.
- pnpm as the package manager when the repository already uses it.

Do not introduce every item by default. A project should only contain tools it actually needs.

## 3. Source structure

Keep application source code inside **src/**. Keep framework configuration and operational resources at the repository root.

```text
project/
├── src/
│   ├── app/                  # Routes, layouts, route handlers
│   ├── components/
│   │   ├── ui/               # Low-level reusable UI primitives
│   │   └── shared/           # Components shared by multiple features
│   ├── features/
│   │   └── <feature>/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── services/
│   │       ├── schemas/
│   │       └── types/
│   ├── hooks/                # Truly cross-feature hooks
│   ├── lib/                  # Shared infrastructure and utilities
│   │   └── api/
│   ├── providers/
│   ├── stores/
│   ├── styles/
│   ├── types/                # Truly global types only
│   └── mocks/
├── public/                   # Public static assets
├── db/                       # Database migrations and SQL
├── scripts/                  # Maintenance and development scripts
├── tests/                    # Cross-feature and integration tests
├── .github/
├── .vscode/
└── configuration files
```

Rules:

- **app/** owns routing and composition. Keep route files thin.
- **features/** owns feature-specific UI, hooks, services, schemas, and types.
- **components/ui/** contains generic primitives, not business-specific components.
- **components/shared/** is for components genuinely reused across features.
- **lib/** contains shared technical infrastructure. Avoid turning it into a dumping ground.
- Keep a helper beside the feature that owns it until there is a real need to share it.
- Do not create empty folders or speculative layers.
- Keep **public/**, database migrations, scripts, tests, and framework configuration outside **src/**.
- Avoid duplicate sources of truth and ambiguous folders such as a catch-all **misc/**.

## 4. Component and function boundaries

- One React component per file. A component file contains one component function and only the props types/interfaces needed by that component.
- Do not define sibling components, reusable helper functions, or unrelated constants in a component file. Move them into their own modules.
- Keep local event handlers and callbacks inside the component or hook that owns their state. Extract them when they are reusable or have a separate responsibility.
- Put independently reusable custom hooks and helper functions in dedicated files.
- Cohesive service modules may expose related operations when splitting them would fragment one domain API. Do not force file-per-function structure into every service module.
- Keep static option lists and configuration data in dedicated data/configuration modules, not mixed into component implementations.
- Put related components, hooks, types, and utilities in the owning feature directory.
- Barrel files may re-export modules but must not contain implementation logic.
- Framework entrypoints may expose multiple framework-required exports (for example, Next.js route handlers or metadata exports). Keep those entrypoints thin and move implementation logic into separate modules.
- Do not create meaningless one-line components solely to satisfy a line-count target. Every component must have a clear UI responsibility.

## 5. Naming conventions

| Item                  | Convention                          | Example          |
| --------------------- | ----------------------------------- | ---------------- |
| React component       | PascalCase                          | ProjectCard      |
| Component file        | kebab-case                          | project-card.tsx |
| Hook                  | use + camelCase                     | useProjects      |
| Function and variable | camelCase                           | getProjectById   |
| Type and interface    | PascalCase                          | ProjectSummary   |
| Constant              | UPPER_SNAKE_CASE for true constants | MAX_UPLOAD_SIZE  |
| Route segment         | lowercase kebab-case                | admin-dashboard  |
| Feature folder        | lowercase kebab-case                | project-registry |
| Boolean               | is, has, can, or should prefix      | isLoading        |

Use descriptive names. Avoid unexplained abbreviations, generic names such as data2, and vague modules such as helpers.ts when a domain name is clearer.

## 6. TypeScript

- Enable strict: true.
- Avoid any. Use unknown at untrusted boundaries and narrow it before use.
- Do not silence errors with @ts-ignore. If unavoidable, use @ts-expect-error with a short reason.
- Avoid unsafe type assertions and non-null assertions unless the invariant is established nearby.
- Model finite states with discriminated unions instead of loosely related booleans.
- Type public function inputs and outputs when doing so clarifies the contract.
- Keep API DTOs, domain models, and UI view models distinct when their responsibilities differ.
- Validate external input at runtime. TypeScript types do not validate HTTP payloads, environment variables, uploads, or database values.
- Prefer small, composable functions with one clear responsibility.

## 7. React and Next.js

- In Next.js App Router, Server Components are the default.
- Add use client only where state, event handlers, browser APIs, or client-only libraries require it. Keep the client boundary as small as practical.
- Keep secrets, database clients, and privileged operations in server-only modules.
- Do not import server-only code into Client Components.
- Keep pages and layouts focused on routing, data loading, and composition; move substantial feature UI into feature components.
- Avoid using useEffect for derived state or as the default data-fetching mechanism.
- Clean up subscriptions, event listeners, observers, and manually created timers.
- Use stable keys for rendered collections.
- Do not introduce global state for data that belongs to one page or one component.
- Follow the documentation shipped with the exact installed framework version before using unfamiliar or changed APIs.

## 8. Data, APIs, and state

- Keep HTTP clients and endpoint definitions centralized by service or feature.
- Define clear request and response contracts. Do not duplicate endpoint strings across components.
- Validate request payloads on the server, even when the frontend already validates them.
- Handle loading, empty, success, and error states explicitly.
- Use appropriate HTTP status codes and return predictable error shapes.
- Apply pagination and filtering at the data source for large collections; do not download an unbounded dataset just to filter it in the browser.
- Keep remote/server state in TanStack Query or the chosen data layer. Keep temporary interaction state local.
- Use Zustand/Redux only when state must be shared across distant parts of the client application.
- Avoid duplicate requests, request waterfalls, and repeated fetching caused by component structure.
- Never access a database directly from browser code.

## 9. UI, accessibility, and responsive behavior

- Use semantic HTML before adding ARIA attributes.
- Every input needs an accessible label. Interactive controls must be keyboard-operable and have visible focus states.
- Provide meaningful loading, empty, validation, and failure feedback.
- Design for mobile, tablet, and desktop. Avoid fixed-width layouts that break at smaller viewports.
- Use shared design tokens for color, spacing, typography, radius, and elevation.
- Keep spacing and alignment consistent across related screens.
- Reuse components when they represent the same interaction or visual pattern; do not abstract one-off UI prematurely.
- Use next/image or the framework's image optimization for application images where appropriate.
- Respect reduced-motion preferences and avoid animation that blocks interaction.

## 10. Security and reliability

- Never expose secrets, private endpoints, or server credentials through NEXT_PUBLIC_* variables.
- Authentication and authorization must be enforced on the server for every protected operation.
- Never trust a role, permission, ownership claim, or identifier supplied only by the client.
- Validate and normalize all untrusted input at the boundary.
- Use secure cookie settings for sessions and protect state-changing requests against CSRF where applicable.
- Restrict redirects, outbound URLs, file types, upload size, and object-storage paths.
- Do not return stack traces, credentials, tokens, or internal infrastructure details to clients.
- Log actionable error context without logging passwords, tokens, personal data, or full sensitive payloads.
- Make destructive operations explicit, authorized, and safe to retry where possible.

## 11. Testing

- Unit-test pure functions, validation, calculations, and domain rules.
- Integration-test API handlers, persistence boundaries, and important service interactions.
- Add end-to-end coverage for critical user journeys when the project has a browser test setup.
- Test failure cases and authorization boundaries, not only happy paths.
- Keep tests deterministic. Avoid relying on arbitrary sleeps, external production services, or shared mutable test data.
- Keep mocks typed and representative of the real API contract.
- Do not let development mocks silently become production data sources.

## 12. Formatting and editor behavior

Prettier is the single formatting authority. ESLint handles correctness and code-quality rules; do not duplicate formatting rules in ESLint.

Default Prettier settings:

```json
{
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "semi": true,
  "singleQuote": false,
  "trailingComma": "all",
  "bracketSpacing": true,
  "arrowParens": "always",
  "endOfLine": "lf",
  "singleAttributePerLine": false
}
```

Editor expectations:

- Prettier is the default formatter for supported source and configuration files.
- Format on save and format on paste are enabled.
- Auto-save runs after a short delay, so formatting does not depend on manually pressing Ctrl+S.
- Format on type is enabled where the editor and formatter support it.
- Use two spaces, LF line endings, UTF-8, and a final newline.
- Do not manually reformat unrelated files during a focused feature change.

Commands:

```bash
pnpm format
pnpm format:check
pnpm lint
pnpm lint:fix
pnpm typecheck
pnpm test
pnpm build
```

## 13. Git and delivery

- Use Conventional Commits: feat:, fix:, refactor:, style:, test:, docs:, chore:.
- Keep changes scoped and reviewable. Do not mix unrelated refactors with feature work.
- Include the package-manager lockfile when dependencies change.
- Never commit secrets, local environment files, generated build output, or personal editor state.
- Do not claim a change is verified until the relevant checks have actually passed.
- Document required environment variables and operational steps without publishing their values.

## 14. Definition of done

- [ ] The implementation follows the existing feature and source boundaries.
- [ ] Types and runtime validation cover untrusted data.
- [ ] Authorization and error handling are enforced at the correct boundary.
- [ ] Loading, empty, success, and failure UI states are handled where relevant.
- [ ] Responsive behavior and accessibility have been considered.
- [ ] Relevant tests pass.
- [ ] Formatting check passes.
- [ ] ESLint passes.
- [ ] TypeScript typecheck passes.
- [ ] Production build passes when the required environment is available.
- [ ] Documentation and environment examples are updated when needed.

A standard is a guardrail, not a reason to add unnecessary abstractions. Prefer the smallest implementation that remains clear, safe, and easy to maintain.
