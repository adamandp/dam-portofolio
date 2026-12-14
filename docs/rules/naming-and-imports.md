# Naming and Imports

Use consistent names so that files, components, hooks, and utilities are easy to locate.

## 1. Naming Conventions

| Item               | Convention             | Example             |
| ------------------ | ---------------------- | ------------------- |
| Folder             | lowercase `kebab-case` | `admin-dashboard/`  |
| File               | lowercase `kebab-case` | `project-card.tsx`  |
| React component    | PascalCase             | `ProjectCard`       |
| Type and interface | PascalCase             | `ProjectCardProps`  |
| Function           | camelCase              | `getProjectById`    |
| Variable           | camelCase              | `projectTitle`      |
| Custom hook        | `use` + camelCase      | `useProjectFilters` |

Use descriptive names that communicate domain and responsibility.

Avoid:

- Unexplained abbreviations.
- Generic filenames such as `helpers.ts` when a domain-specific name is clearer.
- Vague names such as `data2`, `itemNew`, or `tempFunction`.
- Different naming patterns for files that serve the same purpose.

## 2. Component Naming

- Component functions use PascalCase.
- Component filenames use kebab-case.
- The filename should identify the component's responsibility.
- Keep the exported component name aligned with the filename.

Example:

```text
project-card.tsx  →  ProjectCard
admin-navigation.tsx  →  AdminNavigation
project-editor-form.tsx  →  ProjectEditorForm
```

## 3. Hook Naming

- Custom hook names start with `use`.
- Use camelCase after the prefix.
- Name the hook after the state or behavior it exposes.

Examples:

- `useProjectFilters`
- `useImagePreviews`
- `useAdminSession`

Keep the hook in the domain that owns it. Only cross-domain hooks belong in `src/hooks/`.

## 4. Import Conventions

- Prefer the existing `@/` alias for imports from `src/`.
- Use explicit imports so the source of each dependency is clear.
- Keep import paths aligned with the domain folder structure.
- Update all imports when moving or renaming files.
- Avoid deep relative paths that become difficult to maintain when an alias is available.
- Do not introduce a second alias convention without a concrete need.

Example:

```tsx
import ProjectCard from "@/components/projects/project-card";
import { getProjectById } from "@/lib/portfolio-projects";
```

Follow the repository's existing extension convention when writing import paths.

## 5. Barrel Files

Barrel files may re-export modules to provide a stable import surface.

They must not contain:

- Component implementation logic.
- Business rules.
- Side effects.
- Hidden initialization behavior.

Do not create a barrel file for every folder automatically. Add one only when it improves the public import surface.

## 6. Good and Bad Examples

### Good: grouped by domain and responsibility

```text
src/components/
├── projects/
│   ├── data/
│   │   └── project-groups.ts
│   ├── modal/
│   │   ├── project-modal.tsx
│   │   ├── project-modal-header.tsx
│   │   └── project-modal-gallery.tsx
│   ├── project-card.tsx
│   └── public-projects.tsx
└── sections/
    ├── data/
    │   └── marquee-skills.ts
    ├── hero-section.tsx
    └── skill-section.tsx
```

Each domain owns its components and supporting data. The structure makes it clear where a new public project component or homepage section belongs.

### Bad: unrelated responsibilities in one flat folder

```text
src/components/
├── hero.tsx
├── navbar.tsx
├── project-card.tsx
├── project-modal.tsx
├── admin-login.tsx
├── admin-table.tsx
├── use-projects.ts
└── helpers.ts
```

This structure mixes unrelated domains, hooks, and helpers. It makes ownership unclear and encourages the folder to grow without boundaries.

## 7. Final Checks

Before adding or renaming a file:

1. Confirm the domain folder is correct.
2. Use lowercase kebab-case for its path.
3. Give the component or module a descriptive name.
4. Use the existing `@/` alias for source imports.
5. Update import references and tests after moving files.
