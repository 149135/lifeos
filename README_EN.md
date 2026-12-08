<div align="center">

# LifeOS

**Local-First Personal Digital Operating System & Unified Life Dashboard**

[![CI](https://github.com/149135/lifeos/actions/workflows/ci.yml/badge.svg)](https://github.com/149135/lifeos/actions/workflows/ci.yml)
[![Version](https://img.shields.io/badge/version-v2.0.0-3B5BDB?style=flat-square)](./src/config/changelog.ts)
[![License: MIT](https://img.shields.io/badge/License-MIT-12B886?style=flat-square)](./LICENSE)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[简体中文](./README.md) · **English** · [Live Demo](https://149135.github.io/lifeos/)

</div>

---

## Overview

**LifeOS** is a **local-first personal digital dashboard** built for developers and knowledge workers to track and connect five core dimensions of life — **Life, Work, Study, Skills, and Finance** — inside one calm, low-noise workspace.

It requires no backend server or account sign-up: all records persist locally via versioned Zustand stores (`localStorage`) with built-in schema migration (`v1 → v2`) and one-click JSON backup/restore.

### Preview

| Light Mode — Overview Dashboard | Dark Mode — Overview Dashboard |
| :---: | :---: |
| ![LifeOS v2.0 Light Overview](./docs/screenshots/overview-light.png) | ![LifeOS v2.0 Dark Overview](./docs/screenshots/overview-dark.png) |

---

## Key Features

- **Live-Computed Overview (`/`)**: All KPI gauges, sparklines, domain charts, OKR progress bars, and recent activity timelines are computed dynamically from shared Zustand stores with zero hardcoded numbers.
- **Local Rule-Based AI Insight Engine (`/ai-report`)**: Generates real-time cross-domain alerts (study momentum, dining/monthly budget overruns, high-priority task backlog, sleep & habit streaks) via an extensible engine ([aiInsightEngine.ts](./src/utils/aiInsightEngine.ts)) designed for future LLM API integration.
- **OKR Tracking & Custom Drag-and-Drop Dashboard Layout**: Inline OKR progress editing, plus native HTML5 drag-and-drop card reordering and per-card hide/restore persisted locally.
- **Five Dedicated Domain Workbenches** (full Create / Edit / Delete / Filter, bidirectionally synced with Overview):
  - **Life (`/life`)**: Sleep, steps, quick `+250ml` hydration, mood tracker, clickable weekly habit matrix, 30-day sleep/exercise trend chart, and filterable journals.
  - **Work (`/work`)**: Multi-project tabs, **4-column drag-and-drop Kanban board** (`To Do`, `In Progress`, `In Review`, `Done`), list view toggle, weekly work-hour bar chart, and persisted weekly review.
  - **Study (`/study`)**: Annual study heatmap, filterable books & courses tracker, study logs CRUD, daily study checklist, and interactive tag-cloud note filtering.
  - **Skills (`/skill`)**: Dual-layer six-dimension radar chart (current vs. previous quarter), categorized skill tree with quick `+2%` practice actions, achievement badge wall, and growth milestone timeline.
  - **Finance (`/finance`)**: Total assets, liabilities, net worth, savings rate KPIs, 12-month net worth trend, asset allocation donut, **month/category/type/account-filterable transactions table**, and category budget alerts.
- **Flicker-Free Dark Mode**: Powered by Tailwind CSS `dark` class + semantic CSS tokens ([DESIGN.md](./DESIGN.md)) with an inline pre-paint theme bootstrap script.
- **Local-First Backup & `v1 → v2` Schema Migration (`/settings`)**: Export/import complete JSON snapshots with automatic validation and lossless schema migration ([migrations.ts](./src/store/migrations.ts)).
- **Release Changelog & Roadmap (`/changelog`)**: Single-source version configuration ([changelog.ts](./src/config/changelog.ts)) powering top-bar version badges, version timeline, roadmap board, and version-gated first-visit onboarding cards.

---

## Quick Start

```bash
# Clone the repository
git clone https://github.com/149135/lifeos.git
cd lifeos

# Install dependencies
npm install

# Start development server (http://localhost:5173)
npm run dev
```

### Scripts

```bash
npm run dev        # Start local Vite dev server
npm run typecheck  # Run strict TypeScript typechecking (tsc --noEmit)
npm run build      # Typecheck and build production bundle into dist/
npm run preview    # Preview production bundle locally
```

---

## Contributing & License

Contributions, bug reports, and feature ideas are very welcome — please see [CONTRIBUTING.md](./CONTRIBUTING.md).

Licensed under the [MIT License](./LICENSE).
