# Component and Function Boundaries

This document defines how React components and their supporting code should be split into files.

The goal is to keep files easy to understand and maintain without creating meaningless abstractions.

## 1. One Component per Component File

A component file should contain one React component function.

The only additional declarations that should normally live in that file are the component's own props type or interface.

Do not put these in a component file:

- Sibling React components.
- Reusable helper functions.
- Separate custom hooks.
- Unrelated constants or static data.
- Domain models or transformations used by other modules.

If a component file starts to contain multiple independent responsibilities, split those responsibilities into their own files.

## 2. Component Props

Keep a component's private props type or interface beside the component that consumes it.

```tsx
type ProjectCardProps = {
  title: string;
  description: string;
};

export function ProjectCard({ title, description }: ProjectCardProps) {
  return (
    <article>
      <h2>{title}</h2>
      <p>{description}</p>
    </article>
  );
}
```

Create a separate feature-level type module only when multiple components or modules need to share the same types. Do not create a global type file for component-private props.

## 3. Split Meaningful UI Components

When a component renders another meaningful and independently understandable UI unit, extract it into its own component file.

Good extraction candidates include:

- A reusable card, row, toolbar, dialog, or form section.
- A component with its own state and interaction.
- A visually distinct section with a clear responsibility.
- A repeated UI pattern used in multiple places.

Keep simple markup and tightly coupled elements in their parent component. Do not create one-line components solely to reduce line count.

## 4. Functions and Helpers

- Keep event handlers and callbacks inside the component when they only serve that component's local state and behavior.
- Extract a helper into its own module when it has a separate responsibility, is reused, or makes the component substantially easier to understand.
- Keep pure domain transformations in the owning domain's model or utility folder.
- Do not put unrelated helper functions in a component file.
- Use descriptive function names that explain the operation.

The one-component-per-file rule applies to component modules. It does not mean every service function must have its own file.

Cohesive service modules may expose related operations when they form one clear domain API. Avoid fragmenting a service into many tiny files without a meaningful boundary.

## 5. Hooks

- A hook used only by one feature belongs inside that feature's `hooks/` folder or beside the feature code when a subfolder is unnecessary.
- A hook shared across separate domains belongs in `src/hooks/`.
- Keep hook state and effects inside the hook that owns them.
- Do not create a custom hook for a single trivial expression unless it improves reuse or separation of responsibility.
- Do not put hooks inside component files as separate reusable functions.

## 6. Data and Constants

- Move static options, navigation definitions, seed data, and feature configuration out of component implementations.
- Keep data beside the feature that owns it, normally in a `data/` folder.
- Keep shared pure constants in a shared module only when multiple domains actually need them.
- Avoid duplicating the same source of truth across components.

A component file should not become a storage location for long arrays, configuration objects, or unrelated content.

## 7. Types and Models

- Keep component-private props types beside their component.
- Keep types shared by multiple files in the owning feature's `types/` folder.
- Keep types shared across unrelated domains in `src/types/` only when there is a real need.
- Keep parsing, mapping, and domain transformations in `models/` or an appropriately named module.
- Do not mix large domain models with a UI component implementation.

## 8. File Size and Readability

Treat a component approaching 200 lines as a signal to review its boundaries.

This is a review threshold, not a hard limit. A file may remain longer when it has one cohesive responsibility and splitting it would make the code harder to follow.

When reviewing a large component, ask:

1. Does it render multiple distinct UI sections?
2. Does it contain helper logic that belongs in a separate module?
3. Does it own static data that should be moved?
4. Are there child components with independent behavior?
5. Are types or models duplicated or mixed into the UI?

Split along meaningful responsibilities, not arbitrary line counts.

## 9. Framework Entry Points

Next.js entrypoint files may contain framework-required exports in addition to their default component or handler, such as metadata, route configuration, and HTTP methods.

Keep these files focused on framework composition and required exports. Move substantial implementation logic into the owning component or service module.

Do not apply the component-file rule in a way that breaks framework-required conventions.

## 10. Review Checklist

Before considering a component refactor complete:

- [ ] One React component function per component file.
- [ ] Only that component's own props type/interface remains alongside it.
- [ ] Sibling components have their own files.
- [ ] Reusable helpers and hooks live in dedicated modules.
- [ ] Feature data is kept outside component implementations.
- [ ] Types are placed at the narrowest scope that can own them.
- [ ] Files are grouped by domain and responsibility.
- [ ] No behavior, validation, or accessibility behavior was lost during extraction.
- [ ] Imports and tests are updated.
