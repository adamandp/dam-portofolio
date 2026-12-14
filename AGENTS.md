<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Project engineering standard

Read [Web Engineering Standard](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/WEB_STANDARD.md) before implementing or refactoring application code. Treat it as the default project-wide standard for architecture, naming, TypeScript, React/Next.js, security, testing, and formatting.

For DAM Portfolio-specific source placement, component boundaries, and interaction behavior, also read [Repository Rules](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/rules/README.md) and follow its linked documents. Those rules override generic folder examples in the [Web Engineering Standard](https://github.com/adamandp/docs/blob/main/projects/dam-portofolio/WEB_STANDARD.md) when they conflict; the standard remains authoritative for broader engineering practices.

- Preserve existing behavior and keep changes scoped.
- Use pnpm and keep pnpm-lock.yaml synchronized when dependencies change.
- Do not reformat unrelated files during a focused feature change.
- Read the installed Next.js documentation for APIs that may have changed.
