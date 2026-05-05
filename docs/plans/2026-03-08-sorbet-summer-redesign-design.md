# Sorbet Summer — Frontend Visual Redesign Design Doc

**Date**: 2026-03-08
**Scope**: Full visual redesign of the React frontend (preserve all logic, API wiring, routing)
**Aesthetic**: Playful / Maximalist — "Sorbet Summer"

---

## 1. Core Concept

A flavor-reactive design system where the entire UI shifts its accent color when a flavor is selected in OrderBuilder. This is the signature "wow" effect: selecting Strawberry makes the page blush pink-coral; selecting Mint turns it fresh spearmint green.

The aesthetic is sunny, energetic, and round — organic blob shapes, chunky slab display typography, bold pill buttons with hard offset shadows. Feels like a real artisan ice cream shop, not a generic CRUD app.

---

## 2. Color System

### Flavor Themes (CSS custom properties)

Each flavor sets `--flavor-primary`, `--flavor-accent`, `--flavor-bg` on `document.documentElement`.

| Flavor | `--flavor-primary` | `--flavor-accent` | `--flavor-bg` |
|--------|---------------------|-------------------|----------------|
| Vanilla | `#FFE14D` | `#FF9B2F` | `#FFFBEA` |
| Chocolate | `#D4855A` | `#7A3A1A` | `#FFF4EC` |
| Strawberry | `#FF6B8A` | `#FF3366` | `#FFF0F4` |
| Mint Choc Chip | `#4DFFC0` | `#00C9A0` | `#EFFFFA` |
| Cookie Dough | `#FFB86C` | `#E07B30` | `#FFF8EE` |

### Neutral/Default (no flavor selected)

- Background: `#FFF9F5` (warm cream)
- Surface: `#FFFFFF`
- Text: `#1A1A2E` (near-black slate)
- Muted text: `#6B7280`
- Success: `#4DFFC0` (mint)
- Pending: `#FF6B8A` (coral)

### CSS Transition

Use `@property` for animatable custom properties (Chrome 85+), with graceful fallback (no transition on unsupported browsers):

```css
@property --flavor-primary { syntax: '<color>'; inherits: true; initial-value: #FFB86C; }
@property --flavor-accent  { syntax: '<color>'; inherits: true; initial-value: #E07B30; }
@property --flavor-bg      { syntax: '<color>'; inherits: true; initial-value: #FFF9F5; }

:root { transition: --flavor-primary 0.4s ease, --flavor-accent 0.4s ease, --flavor-bg 0.4s ease; }
```

---

## 3. Typography

| Role | Font | Weight | Usage |
|------|------|--------|-------|
| Display | `Alfa Slab One` | 400 (only weight) | Page titles, flavor names on cards, section headings, order total |
| Body / UI | `Nunito` | 400, 600, 800 | Labels, descriptions, nav links, input fields, body copy |
| Numbers/Prices | `Nunito` | 800 | Price displays, stats, counts |

Google Fonts import in `index.html`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Nunito:wght@400;600;800&display=swap" rel="stylesheet">
```

---

## 4. Visual Language

### Blob Shapes

Organic asymmetric `border-radius` on decorative elements:
```css
.blob { border-radius: 60% 40% 55% 45% / 45% 55% 40% 60%; }
```

Slow morphing animation on decorative background blobs:
```css
@keyframes blob-morph {
  0%, 100% { border-radius: 60% 40% 55% 45% / 45% 55% 40% 60%; }
  33%       { border-radius: 45% 55% 65% 35% / 55% 45% 55% 45%; }
  66%       { border-radius: 55% 45% 35% 65% / 45% 55% 65% 35%; }
}
.blob { animation: blob-morph 8s ease-in-out infinite; }
```

### Cards

- `border-radius: 24px` on order cards, summary card
- `border-radius: 50%` or asymmetric on flavor cards (circular/blob)
- Box shadow: `6px 8px 0 0 rgba(26,26,46,0.12)` (hard offset, maximalist)
- Selected/active: `box-shadow: 6px 8px 0 0 var(--flavor-accent)`

### Buttons

- Pill shape: `border-radius: 9999px`
- Primary: `background: var(--flavor-primary); color: #1A1A2E; padding: 0.875rem 2.5rem; font: Nunito 800`
- Shadow: `4px 4px 0 0 var(--flavor-accent)` (hard offset)
- Hover: `transform: translate(-2px, -2px); box-shadow: 6px 6px 0 0 var(--flavor-accent)`
- Secondary/outline: `border: 3px solid var(--flavor-accent)`

### Step Indicator Pills (OrderBuilder)

Horizontal row of pill badges: `① FLAVOR  ② SIZE  ③ TOPPINGS  ④ DETAILS`
- Current step: solid `var(--flavor-primary)` background, scale `1.05`, slight bounce entry animation
- Past step: green `#4DFFC0` with checkmark
- Future step: `#E5E7EB` gray outline

---

## 5. Page Designs

### 5a. Navigation

- Background: `#FFFFFF` with `box-shadow: 0 4px 20px rgba(0,0,0,0.06)`
- Logo: "Sweet Scoops" in `Alfa Slab One` size `1.5rem`, color `var(--flavor-accent)` (transitions with flavor)
- Nav links: pill shape. Active = `background: var(--flavor-primary); color: #1A1A2E`. Inactive = transparent text.
- Height: `4rem`

### 5b. Global Layout

- `background-color: var(--flavor-bg)` on `<body>` (transitions with flavor)
- Decorative blob: `position: fixed; top: -10%; right: -10%; width: 40vw; height: 40vw; opacity: 0.35; background: var(--flavor-primary); z-index: 0; pointer-events: none;` + `blob-morph` animation
- Main content: `max-width: 1280px; margin: auto; padding: 3rem 1.5rem; position: relative; z-index: 1`

### 5c. OrderBuilder Page

**Step indicator**: Horizontal pill row at top.

**Step 0 — Flavor:**
- 2×3 grid of circular/blob cards (200px × 200px approx on desktop)
- Card background = flavor primary color
- Flavor name: `Alfa Slab One` white text, large
- Price: `Nunito 800` white, bottom-right
- Selected: scale `1.05`, thick white ring border, hard offset shadow with accent color

**Step 1 — Size:**
- 3 pill shapes of visually different sizes (Small: width ~140px, Medium: ~180px, Large: ~220px)
- Each shows name, multiplier, and calculated price with current flavor
- Selected = filled with `var(--flavor-primary)` + hard shadow

**Step 2 — Toppings:**
- Chip grid (flex-wrap)
- Each chip: `Nunito 600`, pill shape, emoji + name + price
- Selected: `background: var(--flavor-primary); box-shadow: 3px 3px 0 0 #1A1A2E`

**Step 3 — Details:**
- Large round-corner inputs (`border-radius: 16px`, `border: 3px solid var(--flavor-accent)` when focused)
- Label: `Nunito 600`

**Order Summary Sidebar:**
- Blob-shaped card (asymmetric border-radius)
- Background: `var(--flavor-bg)` with heavier opacity layer
- Line items with Framer Motion `layout` animation
- Total in `Alfa Slab One`, large
- Sticky on desktop

**Success State:**
- Full-page overlay (or section fill)
- CSS confetti: 40 small divs (`8px × 8px`, random rotation, colors from flavor palette) animated to fall
- Giant "Order Placed!" in `Alfa Slab One`
- Bouncing ice cream emoji/icon below
- "Order Another" button

### 5d. QueueDashboard Page

- Decorative blob: top-left, mint green (`#4DFFC0`), slow morph
- Stats bar: horizontal pills — `📋 N Pending`, `✅ N Done`, `⏱ ~N min avg`
- Column headers: `Alfa Slab One`, large — "PENDING" (coral), "DONE" (mint)
- Order cards (`border-radius: 24px`, thick left border):
  - Pending: left border `#FF6B8A`, subtle `box-shadow` pulse animation
  - Done: left border `#4DFFC0`, reduced opacity
- Card: customer name `Alfa Slab One`, flavor/size/toppings as small pills, pickup time `Nunito 600`
- Action buttons: "Mark Done" = solid mint pill; "Cancel" = outline coral pill
- Empty state: centered `🍦` + "No orders yet!" in `Alfa Slab One`

### 5e. MenuPage

- Section 1: Flavors grid (circular cards matching flavor colors — same style as OrderBuilder Step 0 but static/non-interactive display)
- Section 2: Toppings chip grid (all chips static)
- Section 3: Size comparison — 3 circles of different sizes with labels + prices
- Page title: `Alfa Slab One`, large

---

## 6. CSS Architecture

### index.css structure

```
@import "tailwindcss";
@property definitions (animatable custom props)
:root { --flavor-* defaults }
@font-face or Google Fonts note
body { font-family: Nunito; background: var(--flavor-bg); transition }
.blob { border-radius; animation }
@keyframes blob-morph
@keyframes confetti-fall
@keyframes pulse-glow (for pending order cards)
```

### Tailwind usage

Use Tailwind for spacing, grid, flex utilities. Use raw CSS / inline styles for:
- Custom properties (flavor theming)
- Blob border-radius tricks
- Hard offset box-shadows
- Confetti animation

### React theming

A `useFlavorTheme(flavor: Flavor | null)` hook that calls `document.documentElement.style.setProperty` for the 3 CSS custom properties whenever `flavor` changes. Used in `OrderBuilder`.

---

## 7. Files to Modify

| File | Change |
|------|--------|
| `frontend/index.html` | Add Google Fonts link |
| `frontend/src/index.css` | Full rewrite: CSS custom props, blob, confetti, font |
| `frontend/src/App.tsx` | Apply `var(--flavor-bg)` to body wrapper |
| `frontend/src/components/Navigation.tsx` | Visual redesign |
| `frontend/src/pages/OrderBuilder.tsx` | Visual redesign (step pills, flavor cards, size pills, topping chips, details, summary, success) |
| `frontend/src/pages/QueueDashboard.tsx` | Visual redesign (blob bg, stats bar, order cards, columns) |
| `frontend/src/pages/MenuPage.tsx` | Visual redesign (flavor circles, topping chips, size comparison) |
| `frontend/src/components/FlavorCard.tsx` | Circular/blob flavor card |
| `frontend/src/components/SizeSelector.tsx` | Pill-size visual comparison |
| `frontend/src/components/ToppingChip.tsx` | Bold chip with offset shadow |
| `frontend/src/components/OrderCard.tsx` | Redesign with left border + action pills |
| `frontend/src/components/OrderSummaryCard.tsx` | Blob-shaped card |
| `frontend/src/components/QueueStatsBar.tsx` | Pill-badge stats |

### New files

| File | Purpose |
|------|---------|
| `frontend/src/hooks/useFlavorTheme.ts` | Sets CSS custom properties per flavor |

---

## 8. Constraints & Decisions

- **Preserve all logic**: Hooks (`useMenu`, `useOrders`, `useOrderQueue`), API calls, WebSocket integration, routing — untouched.
- **No new dependencies** (Framer Motion already installed). Confetti via pure CSS + React divs.
- **@property fallback**: Browsers without `@property` support (Firefox < 128) will not animate color transitions — acceptable, colors still change instantly.
- **Accessibility**: Ensure color contrast ratios meet WCAG AA. White text on flavor card backgrounds must be tested (Vanilla `#FFE14D` may need dark text).
