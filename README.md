# DAM.DEV — Professional Portfolio

[![Deployment](https://img.shields.io/badge/Deployment-Vercel-black?style=for-the-badge&logo=vercel)](https://dam-portofolio.vercel.app/)
[![Tech Stack](https://img.shields.io/badge/Stack-Next.js%2016%20|%20React%2019-blue?style=for-the-badge&logo=next.js)](https://github.com/adamandp/dam-portofolio)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

A high-performance, aesthetically "unfair" developer portfolio built with a focus on modern architectural patterns, fluid animations, and confident design. This project showcases my capability in engineering scalable web applications and sophisticated UI/UX.

## 🚀 Features

- **Neo-Brutalist & Glassmorphism UI**: High-contrast, bold aesthetics with a sophisticated dark-mode grid layout.
- **Fluid Animations**: Powered by **Motion** (Framer Motion) for seamless transitions and interactive elements.
- **Next.js 16 + React 19**: Utilizing the latest experimental and stable features for maximum performance.
- **Responsive Architecture**: Fully optimized for mobile, tablet, and desktop viewing.
- **Dynamic Skills & Projects**: Showcasing a specialized arsenal in Frontend (React, Vue, Next.js) and Backend (Node.js, NestJS, Prisma).
- **Interactive Analytics Dashboard**: Demonstration of complex data visualization (as seen in the "Shop Control" project).

## 🛠 Technical Arsenal

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Animations**: [Motion](https://motion.dev/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Type Safety**: TypeScript

## 📁 Project Structure

```text
└── 📁 dam-portofolio
    ├── 📁 app           # Next.js App Router (Pages, Layouts, APIs)
    ├── 📁 assets        # Static assets like images and branding
    ├── 📁 components    # Atomic UI components (Shadcn, Custom)
    ├── 📁 lib           # Shared libraries and third-party configs
    ├── 📁 public        # Publicly accessible files
    └── 📁 utils         # Helper functions and business logic
```

## ⚙️ Installation

### Prerequisites

- Node.js (Latest)
- **pnpm** (Recommended)
- Docker (Optional)

### Local Development

1. Clone the repository:

   ```bash
   git clone https://github.com/adamandp/dam-portofolio.git
   cd dam-portofolio
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Run the development server:
   ```bash
   pnpm dev
   ```

### Docker Support

To run the portfolio in a containerized environment:

```bash
docker build -t dam-portofolio .
docker run -p 3000:3000 dam-portofolio
```

## 🤝 Standards

I welcome follow these standards to make this "unfair experience" even better:

### 1. Commit Conventions

We follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` for new features.
- `fix:` for bug fixes.
- `docs:` for documentation changes.
- `style:` for formatting/styling updates.

### 2. Coding Best Practices

- **Strict Typing**: No `any`. Use interfaces and types for all props and data structures.
- **Component Atomicism**: Keep components small, reusable, and focused on a single responsibility.
- **Linting**: Ensure code passes `pnpm lint` before pushing.
- **Performance**: Optimize images using `next/image` and keep client-side motion effects efficient.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

_Engineered with ☕ and passion by **Adam Developer**._


## Production release and SEO

- Canonical domain: https://adamandp.com. Production exposes /robots.txt, /sitemap.xml, and public project detail URLs. Preview is noindex.
- Run pnpm test, pnpm lint, pnpm typecheck, pnpm build before release.
- The release has a temporary legacy read bridge. Stage a production deployment without assigning the domain, verify it, then promote and apply the relational migration with a backup. Admin writes require the relational schema.
- Submit the production sitemap in Google Search Console, verify ownership, inspect the home page and representative project URLs, and enable Search generative AI visibility where available. Indexing and ranking are not guaranteed.
- Object storage maintenance: direct deletion is disabled until all environments are checked. Run the read-only storage audit using appropriately scoped storage-read credentials. Never treat a single database as the complete reference set when a bucket is shared.


## Centralized visitor analytics

Dashboard: https://grafana.adamandp.com/d/visitor-analytics/visitor-analytics

Browser tracking -> same-origin POST /api/analytics -> authenticated Loki push -> Grafana. Only production public routes are tracked. No backend credentials are exposed to client JavaScript. Browser IDs rotate after 30 days; counts are approximate distinct browsers, not people. Tab sessions expire after 30 minutes of inactivity. Heartbeats are emitted during foreground activity. GPC/DNT and the footer opt-out are respected. Loki currently retains logs according to its existing server policy.

Production-only environment variables:
- VISITOR_ANALYTICS_APP: dam-portofolio (unique app identifier)
- VISITOR_ANALYTICS_LOKI_URL: https://loki.adamandp.com/loki/api/v1/push
- VISITOR_ANALYTICS_AUTHORIZATION: server-only Authorization header, stored as a secret

For another application, reuse the browser event schema and authenticated server endpoint with its own application name and allowed public paths/origin. Dashboard Application filter discovers the new app from Loki. Do not expose the shared authorization header in NEXT_PUBLIC variables. Rate limiting is per server instance and analytics counts are estimates, not billing or security metrics.

### Frontend monitoring (Faro)
Production enables the Faro SDK with `NEXT_PUBLIC_FARO_ENABLED=true`. Only public pages on the canonical portfolio domains send telemetry to `https://alloy.adamandp.com/collect`. Faro collects numeric Web Vitals and redacted error types; it does not collect raw errors, stack traces, console logs, user identity, or full query strings. Existing privacy preferences, DNT and GPC are checked before sending. Visitor counts and sessions remain in the existing Visitor Analytics pipeline; Faro signals use a separate Loki stream. Keep the flag disabled in development and preview.
