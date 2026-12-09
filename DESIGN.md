# SYSTEM DESIGN LANGUAGE & SPECIFICATION - SPORTS CENTER (SCMS)

> **FOR DEVELOPERS AND AI AGENTS**: This is the single source of truth regarding the UI/UX design language, color palette, typography, layout structures, components, and design tokens for the Sports Center Management System (SCMS). 
> **ALL** UI code modifications or newly generated components in Frontend (`core/fe`) **MUST STRICTLY COMPLY WITH AND IMPROVE UPON** the rules defined in this document.

---

## 1. Core Design Philosophy & Evolution Directives

1. **Strict Design Language Compliance & Iterative Improvement (AI Directive):**
   - AI Agents and developers reading this specification MUST use it as the foundational baseline.
   - Any UI enhancement, feature addition, or refactoring MUST **respect, refine, and improve upon** this existing design language.
   - **Arbitrary changes, stylistic divergences, or inventing unapproved/inconsistent UI patterns are STRICTLY PROHIBITED.**
2. **Modern, Clean & Athletic Aesthetics:**
   - Dominant Action Blue (`#2563eb`) paired with Athletic Brand Navy (`#0f172a`).
   - Crisp lines with deliberate rounded corners (10px for Controls, 16px for Cards/Modals, 26px for Page Header Banners).
3. **Comprehensive Dual Mode Support (Light & Dark):**
   - Managed entirely via Tokens (`createAppTheme`) and CSS Variables (`--scms-*`).
   - Hardcoding fixed HEX/RGB colors in inline styles or custom CSS without CSS variables or theme tokens is strictly forbidden.
4. **Standardized on Ant Design v6:**
   - Powered by Ant Design v6 (`antd`).
   - Theme customized via `ConfigProvider` (`createAppTheme`) and shared CSS variables to guarantee consistent portal, modal, popover, and component styling.
5. **Accessible & Responsive Micro-Interactions:**
   - Clear focus indicators (`:focus-visible` with 3px outline offset).
   - Micro-hover interactions (`translateY(-1px)` for primary buttons).
   - Fluid responsiveness across viewport sizes (320px mobile up to 1600px+ ultrawide displays).

---

## 2. Color System & Design Tokens

### 2.1. Core Brand Colors
- **Primary Action Blue:** `#2563eb` (`var(--scms-action)`)
- **Primary Action Hover:** `#1d4ed8` (`var(--scms-action-hover)`)
- **Brand Navy:** `#0f172a` (`var(--scms-brand-navy)`)
- **Text On Accent:** `#ffffff` (`var(--scms-on-accent)`)
- **Danger Action:** `#b91c1c` (`var(--scms-danger-action)`)

### 2.2. Dual Mode Color Palette Matrix

| Token Key / Variable | Light Mode | Dark Mode | Intended Usage & Scope |
| :--- | :--- | :--- | :--- |
| `canvas` (`--scms-canvas`) | `#f6f8fc` | `#0b1220` | Full app background canvas |
| `surface` (`--scms-surface`) | `#ffffff` | `#111c2e` | Cards, Modals, Tables, Panels |
| `surface-soft` (`--scms-surface-soft`) | `#f8fafc` | `#162338` | Table headers, sub-panels |
| `text` (`--scms-text`) | `#17243b` | `#e6edf7` | Primary text (Headings, Body) |
| `muted` (`--scms-muted`) | `#52627a` | `#acbbd0` | Secondary text, Subtitles, Descriptions |
| `subtle` (`--scms-subtle`) | `#5f6f85` | `#99aac2` | Placeholders, Disabled items, Unselected nav |
| `border` (`--scms-border`) | `#dce3ee` | `#35475f` | Primary card borders, Input borders |
| `border-soft` (`--scms-border-soft`) | `#e8edf5` | `#293a51` | Subtle dividers, Secondary borders |
| `hover` (`--scms-hover`) | `#eef4ff` | `#20324d` | Hover background for list/table rows |
| `blue` (`--scms-blue`) | `#1d4ed8` | `#8db8ff` | Links, Active nav states, Accent text |
| `soft-blue` (`--scms-soft-blue`) | `#eef4ff` | `#192e4d` | Background for Blue Tags/Badges |
| `blue-border` (`--scms-blue-border`) | `#b9d0fa` | `#456da4` | Border for Blue Tags/Badges |
| `success` (`--scms-success`) | `#15803d` | `#8ad8a3` | Active / Paid / Success state text |
| `success-soft` (`--scms-success-soft`) | `#edf8ef` | `#142e26` | Background for Success Tags |
| `warning` (`--scms-warning`) | `#925400` | `#f5cd80` | Pending / Frozen / Warning state text |
| `warning-soft` (`--scms-warning-soft`) | `#fff7e6` | `#332a1a` | Background for Warning Tags |
| `danger` (`--scms-danger`) | `#b91c1c` | `#ffa39e` | Error / Locked / Cancelled state text |
| `danger-soft` (`--scms-danger-soft`) | `#fff1f0` | `#381f29` | Background for Danger Tags |
| `purple` (`--scms-purple`) | `#6d28d9` | `#d6b6ff` | Special roles / Unique status tags |
| `purple-soft` (`--scms-purple-soft`) | `#f5f0ff` | `#302141` | Background for Purple Tags |
| `focus-ring` (`--scms-focus-ring`) | `#2563eb` | `#8db8ff` | Accessible focus outline |

### 2.3. Semantic Tag Overrides (AntD Tag Mapping)
All Ant Design `Tag` variants are automatically styled via global CSS (`themeExperience.css`):
- **Success (Green):** `ant-tag-green`, `ant-tag-success` ➔ text `var(--scms-success)`, background `var(--scms-success-soft)`.
- **Processing (Blue/Cyan/Geekblue):** `ant-tag-blue`, `ant-tag-processing`, `ant-tag-cyan` ➔ text `var(--scms-blue)`, background `var(--scms-soft-blue)`, border `var(--scms-blue-border)`.
- **Warning (Orange/Gold/Yellow):** `ant-tag-warning`, `ant-tag-orange`, `ant-tag-gold` ➔ text `var(--scms-warning)`, background `var(--scms-warning-soft)`.
- **Danger (Red/Volcano):** `ant-tag-error`, `ant-tag-red`, `ant-tag-volcano` ➔ text `var(--scms-danger)`, background `var(--scms-danger-soft)`.
- **Purple:** `ant-tag-purple` ➔ text `var(--scms-purple)`, background `var(--scms-purple-soft)`.

---

## 3. Typography & Font System

- **Heading Font Family:** `'Plus Jakarta Sans', Inter, system-ui, sans-serif`
- **Body & Control Font Family:** `Inter, 'Segoe UI', Roboto, system-ui, sans-serif`
- **Typography Scale & Weights:**
  - **Page Title (`Typography.Title level={2}`):** `27px` – `36px`, Weight `800`, Letter-spacing `-0.05em`.
  - **Section Title (`Typography.Title level={3}`):** `20px` – `24px`, Weight `750`, Letter-spacing `-0.025em`.
  - **Card Title (`Card head`):** `16px`, Weight `700`.
  - **Body Text (Default):** `14px`, Line-height `1.55`.
  - **Form Label:** `14px`, Weight `600`, Color `var(--scms-text)`.
  - **Eyebrow / Badge Tag:** `10px` – `11px`, Weight `700`, Letter-spacing `0.11em`, Uppercase pill style.

---

## 4. Geometry, Elevation & Spacing Tokens

### 4.1. Corner Radius Hierarchy
- **Control Radius (`RADIUS.CONTROL` / `var(--scms-control-radius)`):** `10px` (Buttons, Inputs, Selects, Tags, SearchInput).
- **Card Radius (`RADIUS.CARD` / `var(--scms-card-radius)`):** `16px` (Cards, Modals, Table Wrappers, Hero Cards).
- **Banner Radius:** `26px` (Page Header Banners).
- **Pill Radius:** `999px` (Nav Items, Search Input Pills, Avatars, Badges).

### 4.2. Control Heights
- **Standard Control Height (`controlHeight`):** `44px` (Buttons, Inputs, Selects, DatePickers).
- **Auth Form Inputs:** `52px` (Desktop) / `48px` (Mobile).
- **Sticky Main Header:** `76px`.

### 4.3. Elevation & Shadows
- **Panel Shadow (Cards & Page Headers):** `0 18px 40px -38px rgb(15 23 42 / 32%)` (Light) / `0 18px 40px -30px rgb(0 0 0 / 45%)` (Dark).
- **Primary Button Hover Shadow:** `0 8px 18px rgb(37 99 235 / 17%)`.
- **Brand Mark Elevation:** `0 5px 14px rgb(37 99 235 / 24%)`.

### 4.4. Spacing Tokens (`SPACING`)
Imported from `@/theme/theme`:
- `SPACING.XS` = 4px
- `SPACING.SM` = 8px
- `SPACING.MD` = 16px
- `SPACING.LG` = 24px
- `SPACING.XL` = 32px
- `SPACING.XXL` = 48px

---

## 5. Layout Architecture

### 5.1. Main Layout (`MainLayout.jsx`)
App shell for authenticated routes:
1. **Top Navigation Header (`MainHeader.jsx`):**
   - Sticky top bar (`top: 0`, `height: 76px`, `z-index: 20`).
   - Background `#0f172a` (Brand Navy).
   - Brand logo on left ➔ Main navigation menu in center (Pill items) ➔ Actions on right (Notifications, Theme Selector, Account Dropdown).
2. **Main Content Container (`scms-app-content`):**
   - Max width `1440px`, centered.
   - Responsive horizontal padding `clamp(18px, 3vw, 48px)`.
   - All flex/grid child containers MUST enforce `min-width: 0` to prevent overflow.
3. **Page Header Banner (`PageHeader.jsx`):**
   - **EVERY PAGE** MUST begin with `<PageHeader title="..." subtitle="..." extra={...} eyebrow="..." />`.
   - Styled with subtle gradient background, `26px` radius, border `var(--scms-border)`, and soft panel shadow.

### 5.2. Auth Layout (`AuthLayout.jsx`)
Full-screen login/register layout:
- **Desktop (>= 820px):** 2-column grid (`minmax(340px, 0.88fr)` Brand Hero + `minmax(420px, 1.12fr)` Form Panel).
- **Mobile (< 820px):** Single column layout with simplified brand header and responsive 48px inputs.

---

## 6. Component Patterns & Guidelines

### 6.1. Buttons (`Button`)
- **Primary Button:** Background `var(--scms-action)` (`#2563eb`), text `var(--scms-on-accent)`, font-weight 600, radius `10px`, hover `translateY(-1px)`.
- **Dangerous Primary Button:** Background `var(--scms-danger-action)` (`#b91c1c`), text white.
- **Theme Selector (`ThemeSelector.jsx`):** 40x40px square toggle displaying Sun / Moon / System icons.

### 6.2. Search Control (`SearchInput.jsx`)
- Wrap search boxes using `<SearchInput />` component to standardize height 44px, radius 10px, and integrated search button.

### 6.3. Data Tables & Status Tags (`Table` & `StatusTag`)
- Use Ant Design `Table` for tabular data.
- All status/role columns **MUST** use `<StatusTag value={record.status} meta={META_MAP} />`.
- Enforce pagination default `pageSize: 10`, options `['10', '20', '50']`.

### 6.4. Forms (`Form`)
- Use `layout="vertical"` for forms.
- Form labels: 14px font size, weight 600, color `var(--scms-text)`.
- Password fields: Use `Input.Password`.

---

## 7. STRICT DIRECTIVES FOR AI AGENTS & DEVELOPERS

When creating or refactoring UI components in `core/fe`, AI Agents **MUST** adhere to the following strict rules:

1. 🎯 **BUILD UPON & IMPROVE THE SYSTEM - DO NOT DIVERGE:**
   - Any new UI feature MUST follow and enhance this design language.
   - Arbitrarily altering, overriding, or introducing conflicting design styles, colors, or component structures is **STRICTLY PROHIBITED**.
2. ❌ **NO HARDCODED COLOR VALUES IN INLINE STYLES:**
   - *Bad:* `<div style={{ backgroundColor: '#ffffff', color: '#333' }}>`
   - *Good:* `<div style={{ backgroundColor: 'var(--scms-surface)', color: 'var(--scms-text)' }}>` or use `Typography.Text`.
3. ❌ **NO RAW HTML BUTTONS OR INPUTS:**
   - Always use `Button`, `Input`, `Select`, `Table`, `Card`, `Modal`, `Form`, `Flex`, `Space`, `Typography` from `antd`.
4. ❌ **ENFORCE `min-width: 0` ON FLEX/GRID CONTAINERS:**
   - All flex and grid child elements must include `min-width: 0` to maintain responsive layout integrity.
5. ❌ **ONLY USE `@ant-design/icons`:**
   - Icon library is strictly `@ant-design/icons`. Do not introduce FontAwesome, Lucide, or raw inline SVGs.
6. ❌ **ALWAYS START PAGES WITH `<PageHeader />`:**
   - Every page in `src/pages/...` must begin with `<PageHeader title="..." subtitle="..." extra={...} />`.
7. ❌ **ALWAYS USE `<StatusTag />` FOR STATUS DISPLAY:**
   - Status values must be rendered via `<StatusTag value={val} meta={META_MAP} />` using predefined metadata maps in `src/constants/`.
8. ❌ **USE SPACING TOKENS FOR GAPS:**
   - Use `<Flex gap={SPACING.MD}>` or `<Space size={SPACING.SM}>` instead of random numeric inline gaps.
9. ❌ **VERIFY PERFECT DUAL MODE COMPATIBILITY:**
   - Ensure components look sharp, legible, and visually balanced in both Light and Dark (`[data-theme="dark"]`) modes.

---

*This document is the official UI/UX Design System Specification for the Sports Center Management System (SCMS).*
