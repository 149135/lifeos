# Design System: 个人数字化控制台 LifeOS
**Project ID:** 2111256704842617136

## 1. Visual Theme & Atmosphere
LifeOS embodies a calm, disciplined, and utilitarian minimalism inspired by Notion and Linear. Built Desktop-first for sustained daily reflection and personal telemetry, the interface prioritizes high signal-to-noise ratio, generous breathing room, and strict grid alignment. Every visual element is intentionally flat and crisp: gradients, decorative illustrations, and heavy drop shadows are strictly forbidden. Depth is communicated quietly through subtle surface shifts between a cool fog-gray canvas and pure white cards anchored by razor-thin hairline borders. All copy uses Simplified Chinese with clean, tabular numeric figures so personal metrics can be scanned effortlessly.

## 2. Color Palette & Roles
### Canvas, Surfaces & Borders
* **Fog White-Gray Canvas (`#F7F8FA`)**: Primary application background and nested list-item surface, eliminating stark glare while giving cards quiet contrast.
* **Pure Paper White (`#FFFFFF`)**: Primary card and elevated surface container background for maximum legibility.
* **Whisper Lavender-Tint Sidebar (`#F0F3FF`)**: Subtle tinted surface for the fixed left navigation rail and soft KPI icon wells, softly distinguishing navigation chrome from the main workspace without harsh contrast.
* **Muted Cool Gray Track (`#F3F4F6` / `#EEEDF8`)**: Background fill for search inputs, active navigation pills, and unfilled progress bar tracks.
* **Crisp Hairline Gray (`#E5E7EB`)**: Universal 1px structural divider for cards, header, sidebar edge, inputs, and timeline stems.
* **Subtle Dashed Slate (`#C4C5D6`)**: Border color reserved for dashed extensible placeholder states (such as adding future modules).

### Typography & Neutrals
* **Deep Ink Charcoal (`#1A1B23` / `#1F2937`)**: Primary text color for headings, card titles, KPI figures, and active list items.
* **Balanced Slate Gray (`#444654` / `#6B7280`)**: Secondary text for dates, subtitles, metadata captions, and inactive navigation icons.

### Primary Accent & Semantic Status
* **Composed Indigo (`#3B5BDB`)**: Primary brand fill for main action buttons, version pills, and Work module highlights.
* **Deep Indigo Ink (`#1A40C2`)**: Active navigation text, inline "View All" links, focus borders, and checked checkboxes for WCAG-crisp contrast on light surfaces.
* **Soft Indigo Tint (`#DDE1FF` text `#001355`)**: Subtle container fill for medium-priority (`P1`) tags.
* **Fresh Mint Success (`#12B886`)**: Positive trends, completed goal checks, and Life module identity.
* **Crisp Crimson Alert (`#E03131`)**: Notification unread dots and critical error indicators; paired with **Blush Alert Tint (`#FFDAD6` text `#93000A`)** for urgent `P0` priority pills.

### Five Domain Module Accents (Accents Only — Never Large Fills)
Used strictly for 12px header dots, icon tints, progress fills, heatmap cells, and chart series:
* **Life / 生活 — Mint Emerald (`#12B886`)**
* **Work / 工作 — Composed Indigo (`#3B5BDB`)**
* **Study / 学习 — Royal Grape Violet (`#7950F2`)**
* **Skill / 能力 — Energetic Tangerine (`#F76707`)**
* **Finance / 理财 — Warm Amber Gold (`#FAB005`)**

## 3. Typography Rules
* **Font Stack**: **Noto Sans SC** paired with **Inter** (`Noto Sans SC, Inter, sans-serif`) for seamless bilingual harmony; all KPI values, percentages, currency amounts, and timestamps use crisp Inter tabular numerals for vertical column alignment.
* **Type Scale & Hierarchy**:
  * **KPI Display (`32px`, line-height `40px`, SemiBold–Bold `600–700`)**: Large hero numbers inside KPI summary cards and Net Worth readout.
  * **Section / Page Title (`24px`, line-height `32px`, SemiBold `600`)**: Primary view headers.
  * **Card Heading (`20px`, line-height `28px`, SemiBold `600`)**: Module card headers and mini-indicator stat readouts.
  * **Body Standard (`14px`, line-height `20px`, Regular `400` / Medium `500` for labels)**: Navigation links, checklist rows, timeline body text, and primary button text.
  * **Auxiliary Caption (`12px`, line-height `16px`, Regular `400` / Medium `500`)**: Timestamps, trend deltas, badge labels, sidebar group titles (uppercase with relaxed tracking), and footer sync status.

## 4. Component Stylings
* **Buttons**: Gently rounded corners (`8px`). Primary buttons use solid Composed Indigo (`#3B5BDB`) with Pure White text (`#FFFFFF`), whisper-soft shadow, and slight opacity dim on hover. Icon-only utility buttons are square (`40px × 40px`) with `8px` corners and soft neutral hover fills. Extensible placeholder buttons ("+ 添加模块") feature generous `12px` corners and a `2px` dashed `#C4C5D6` outline that transitions to Deep Indigo on hover.
* **Cards & Containers**: Pure Paper White (`#FFFFFF`) surfaces with comfortably rounded corners (`12px`), a uniform `1px` `#E5E7EB` hairline border, whisper-light elevation (`0 1px 2px rgba(31, 41, 55, 0.04)`), and `24px` internal padding. Module headers lead with a `12px` circular module-colored dot on the left and a `#1A40C2` "查看全部 →" text link on the right. Nested rows inside cards sit on Fog White-Gray (`#F7F8FA`) with `8px` corners and `1px` `#E5E7EB` borders.
* **Inputs & Search**: Height `38–40px`, gently rounded corners (`8px`), Muted Cool Gray (`#F3F4F6`) fill with `1px` `#E5E7EB` border, leading search icon, and a crisp bordered `⌘K` keycap badge on the right; focus transitions border to Deep Indigo (`#1A40C2`).
* **Badges & Progress Bars**: Version pills and progress tracks are fully pill-shaped (`9999px`); priority tags (`P0`, `P1`) use subtly rounded corners (`4px`) with low-saturation tinted backgrounds. Progress tracks sit at `6–8px` height (`#EEEDF8` track with solid module-colored fill).
* **Iconography**: Uniform minimalist linear icons (`1.5px` stroke weight, `18–20px` size), inheriting secondary neutral gray by default and shifting to Deep Indigo or domain accent color when highlighted.

## 5. Layout Principles
* **Application Shell**: Fixed `64px` full-width top header bar (`#F7F8FA` with bottom `1px` `#E5E7EB` border) paired with a fixed `240px` left navigation sidebar (`#F0F3FF` with right `1px` `#E5E7EB` border), housing user workspace profile, main module links, "记录" sub-group, and bottom settings/changelog links.
* **Canvas & Grid**: Main scrollable workspace sits on `#F7F8FA` with a centered `1440px` max-width container and `32px` outer padding (`32px` vertical rhythm between major rows).
* **12-Column Responsive Architecture**: Built on an `8px` spacing grid with `24px` (`1.5rem`) column gutters:
  * **Row 1**: 4 equal-width KPI metric cards.
  * **Row 2**: Balanced 6 + 6 split for primary high-detail modules (Work + Study).
  * **Row 3**: Even 4 + 4 + 4 triad for medium-density modules (Life + Skill + Finance).
  * **Row 4**: Asymmetric 8 + 4 split for chronological Activity Timeline alongside Weekly Goals and extensible module slot.
  * **Footer**: Clean single-line utility bar separated by a `1px` `#E5E7EB` top rule displaying version, last sync timestamp, and changelog link.
