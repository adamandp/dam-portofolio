# DAM Portfolio — Project Rules

These documents define the repository-specific rules for organizing, implementing, and maintaining DAM Portfolio.

They are intended to be used whenever you create, move, split, or refactor source files. Read this index first, then open the rule document relevant to the change.

## Rule Documents

| Document                                                                    | Responsibility                                                                                        |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| [Folder Structure](./folder-structure.md)                                   | Source layout, domain ownership, and where files belong.                                              |
| [Component Boundaries](./component-boundaries.md)                           | Component size, one-component-per-file, hooks, types, data, and helper extraction.                    |
| [Naming and Imports](./naming-and-imports.md)                               | File and symbol naming, import conventions, and examples.                                             |
| [Click Outside and Unsaved Changes](./click-outside-and-unsaved-changes.md) | Click outside, dirty state, confirmation, state preservation, and English user-facing error messages. |

## Core Rules

1. Keep application source code inside `src/`.
2. Keep `src/app/` focused on routing, data loading, and page composition.
3. Group UI under `src/components/` by product domain, not in one flat directory.
4. Keep public portfolio UI separate from admin dashboard UI.
5. One React component function per component file.
6. Keep a component's own props types/interfaces beside that component.
7. Extract separate components, reusable helpers, hooks, and feature data into their own modules.
8. Keep feature-specific files close to the feature that owns them.
9. Use `src/hooks/` only for hooks shared across domains.
10. Keep generic UI primitives in `src/components/ui/`; business-specific UI belongs to its domain.
11. Do not create catch-all folders, empty folders, or speculative architecture layers.
12. Treat a component approaching 200 lines as a review signal, not an automatic split requirement.
13. Apply the click-outside and unsaved-changes behavior defined in [Click Outside and Unsaved Changes](./click-outside-and-unsaved-changes.md).
14. Keep all user-facing error messages in English, including validation, API, server, toast, and notification errors.

## Which Standard Takes Priority?

This repository has both a general engineering standard and project-specific foldering rules:

- **This directory (`docs/rules/`)** is the source of truth for DAM Portfolio's source layout, component placement, interaction behavior, and user-facing error-message language.
- **[WEB_STANDARD.md](../../WEB_STANDARD.md)** defines broader engineering practices such as TypeScript, React/Next.js, APIs, security, accessibility, testing, formatting, and delivery.
- **[AGENTS.md](../../AGENTS.md)** tells coding agents which standards to read and follow.

If a generic folder example in `WEB_STANDARD.md` conflicts with the actual DAM Portfolio structure, follow the project-specific rules in this directory. In particular, DAM Portfolio uses domain folders under `src/components/`; do not introduce a generic `src/features/` layer by default.

## Before Changing the Structure

1. Identify which product domain owns the behavior.
2. Check whether a suitable folder already exists.
3. Put the file in the owning domain instead of creating a new top-level abstraction.
4. Split files only along meaningful responsibility boundaries.
5. Update imports and tests after moving files.
6. Update these rules if the repository's architecture intentionally changes.

Do not create a folder solely because a framework or another repository uses that convention. Follow the structure that exists here unless there is a clear architectural reason to change it.
