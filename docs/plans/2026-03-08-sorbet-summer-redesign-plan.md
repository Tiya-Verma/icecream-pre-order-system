# Sorbet Summer Frontend Redesign — Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace the generic warm-brown UI with a playful maximalist "Sorbet Summer" aesthetic — flavor-reactive CSS theming, Alfa Slab One display font, organic blob shapes, bold offset shadows, and a confetti success state.

**Architecture:** Pure visual replacement — all hooks, API calls, WebSocket logic, and routing are preserved exactly. CSS custom properties (`--flavor-primary`, `--flavor-accent`, `--flavor-bg`) are set on `:root` via a new `useFlavorTheme` hook whenever a flavor is selected, propagating the color theme to the entire page.

**Tech Stack:** React 19 + TypeScript + Framer Motion (already installed) + Tailwind (utilities only) + Google Fonts (Alfa Slab One, Nunito) + pure CSS blob/confetti animations.

> **Note on testing:** This is a pure visual redesign with no logic changes. There are no unit tests to write. Each task's verification step is visual: run `npm run dev`, open the browser, and confirm the visual output. Run `npm run lint` to catch TypeScript errors.

---

### Task 1: CSS Foundation + Google Fonts

**Files:**
- Modify: `frontend/index.html`
- Modify: `frontend/src/index.css`

**Step 1: Update index.html — replace DM Sans with Alfa Slab One + Nunito, update title**

Replace the entire contents of `frontend/index.html`:

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/vite.svg" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Sweet Scoops 🍦</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Nunito:wght@400;600;800&display=swap" rel="stylesheet">
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

**Step 2: Rewrite index.css with the full design system**

Replace the entire contents of `frontend/src/index.css`:

```css
@import "tailwindcss";

/* Animatable custom properties (Chrome 85+; graceful fallback: instant change) */
@property --flavor-primary { syntax: '<color>'; inherits: true; initial-value: #FFB86C; }
@property --flavor-accent  { syntax: '<color>'; inherits: true; initial-value: #E07B30; }
@property --flavor-bg      { syntax: '<color>'; inherits: true; initial-value: #FFF9F5; }

:root {
  --flavor-primary: #FFB86C;
  --flavor-accent: #E07B30;
  --flavor-bg: #FFF9F5;
  --color-text: #1A1A2E;
  --color-muted: #6B7280;
  --color-success: #4DFFC0;
  --color-pending: #FF6B8A;
  transition: --flavor-primary 0.4s ease, --flavor-accent 0.4s ease, --flavor-bg 0.4s ease;
}

body {
  font-family: 'Nunito', system-ui, sans-serif;
  background-color: var(--flavor-bg);
  color: var(--color-text);
  transition: background-color 0.4s ease;
}

/* Blob shapes — organic asymmetric border-radius */
.blob {
  border-radius: 60% 40% 55% 45% / 45% 55% 40% 60%;
  animation: blob-morph 8s ease-in-out infinite;
}

.blob-2 {
  border-radius: 45% 55% 35% 65% / 55% 45% 65% 35%;
  animation: blob-morph 10s ease-in-out infinite reverse;
}

@keyframes blob-morph {
  0%, 100% { border-radius: 60% 40% 55% 45% / 45% 55% 40% 60%; }
  33%       { border-radius: 45% 55% 65% 35% / 55% 45% 55% 45%; }
  66%       { border-radius: 55% 45% 35% 65% / 45% 55% 65% 35%; }
}

/* Pending order cards — pulsing glow */
@keyframes pulse-glow {
  0%, 100% { box-shadow: 4px 4px 0 0 rgba(26,26,46,0.08), 0 0 0 0 rgba(255,107,138,0.4); }
  50%       { box-shadow: 4px 4px 0 0 rgba(26,26,46,0.08), 0 0 0 8px rgba(255,107,138,0); }
}

.pending-pulse {
  animation: pulse-glow 2s ease-in-out infinite;
}

/* Confetti pieces — fall from top */
@keyframes confetti-fall {
  0%   { transform: translateY(-20px) rotate(0deg); opacity: 1; }
  100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
}

.confetti-piece {
  position: fixed;
  animation: confetti-fall linear forwards;
  pointer-events: none;
  z-index: 9999;
}

/* Primary button — hard offset shadow style */
.btn-primary {
  background: var(--flavor-primary);
  color: var(--color-text);
  border-radius: 9999px;
  padding: 0.875rem 2.5rem;
  font-family: 'Nunito', sans-serif;
  font-weight: 800;
  font-size: 1rem;
  box-shadow: 4px 4px 0 0 var(--flavor-accent);
  border: none;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s, background-color 0.4s;
  outline: none;
}

.btn-primary:hover:not(:disabled) {
  transform: translate(-2px, -2px);
  box-shadow: 6px 6px 0 0 var(--flavor-accent);
}

.btn-primary:active:not(:disabled) {
  transform: translate(1px, 1px);
  box-shadow: 2px 2px 0 0 var(--flavor-accent);
}

.btn-primary:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
```

**Step 3: Verify lint passes**

```bash
cd frontend && npm run lint
```
Expected: No errors (only CSS changes so far).

**Step 4: Commit**

```bash
cd frontend && git add index.html src/index.css && git commit -m "feat: add Sorbet Summer CSS design system (fonts, custom props, blobs, confetti)"
```

---

### Task 2: useFlavorTheme Hook

**Files:**
- Create: `frontend/src/hooks/useFlavorTheme.ts`

**Step 1: Create the hook**

```typescript
// frontend/src/hooks/useFlavorTheme.ts
import { useEffect } from 'react'
import type { Flavor } from '../types'

export const FLAVOR_THEMES: Record<string, { primary: string; accent: string; bg: string }> = {
  'Vanilla':            { primary: '#FFE14D', accent: '#FF9B2F', bg: '#FFFBEA' },
  'Chocolate':          { primary: '#D4855A', accent: '#7A3A1A', bg: '#FFF4EC' },
  'Strawberry':         { primary: '#FF6B8A', accent: '#FF3366', bg: '#FFF0F4' },
  'Mint Chocolate Chip':{ primary: '#4DFFC0', accent: '#00C9A0', bg: '#EFFFFA' },
  'Cookie Dough':       { primary: '#FFB86C', accent: '#E07B30', bg: '#FFF8EE' },
}

const DEFAULT_THEME = { primary: '#FFB86C', accent: '#E07B30', bg: '#FFF9F5' }

export function useFlavorTheme(flavor: Flavor | null) {
  useEffect(() => {
    const theme = flavor ? (FLAVOR_THEMES[flavor.name] ?? DEFAULT_THEME) : DEFAULT_THEME
    const root = document.documentElement
    root.style.setProperty('--flavor-primary', theme.primary)
    root.style.setProperty('--flavor-accent', theme.accent)
    root.style.setProperty('--flavor-bg', theme.bg)
  }, [flavor])
}
```

**Step 2: Verify lint**

```bash
cd frontend && npm run lint
```
Expected: No errors.

**Step 3: Commit**

```bash
git add frontend/src/hooks/useFlavorTheme.ts && git commit -m "feat: add useFlavorTheme hook for flavor-reactive CSS theming"
```

---

### Task 3: Navigation Redesign

**Files:**
- Modify: `frontend/src/components/Navigation.tsx`

**Step 1: Replace Navigation.tsx**

```tsx
// frontend/src/components/Navigation.tsx
import { NavLink } from 'react-router-dom'

const links = [
  { to: '/order', label: 'Order' },
  { to: '/queue', label: 'Queue' },
  { to: '/menu',  label: 'Menu'  },
]

export default function Navigation() {
  return (
    <nav
      className="sticky top-0 z-50"
      style={{
        backgroundColor: '#FFFFFF',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        borderBottom: '3px solid var(--flavor-primary)',
        transition: 'border-color 0.4s',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center gap-3 h-16">
        <span
          className="mr-6 text-xl"
          style={{
            fontFamily: "'Alfa Slab One', Georgia, serif",
            color: 'var(--flavor-accent)',
            transition: 'color 0.4s',
          }}
        >
          🍦 Sweet Scoops
        </span>

        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              padding: '0.375rem 1.125rem',
              borderRadius: '9999px',
              fontFamily: 'Nunito, sans-serif',
              fontWeight: 800,
              fontSize: '0.9rem',
              backgroundColor: isActive ? 'var(--flavor-primary)' : 'transparent',
              color: isActive ? '#1A1A2E' : '#6B7280',
              boxShadow: isActive ? '2px 2px 0 0 var(--flavor-accent)' : 'none',
              transition: 'all 0.2s',
              textDecoration: 'none',
            })}
          >
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
```

**Step 2: Visual check**

Run `npm run dev`, navigate to any page. Confirm:
- Logo uses Alfa Slab One, colored `#E07B30` (default cookie dough accent)
- Active nav link has a filled pill shape
- Bottom border of nav is `#FFB86C`

**Step 3: Commit**

```bash
git add frontend/src/components/Navigation.tsx && git commit -m "feat: redesign Navigation with Sorbet Summer pill links"
```

---

### Task 4: App.tsx — Global Layout + Decorative Blob

**Files:**
- Modify: `frontend/src/App.tsx`

**Step 1: Replace App.tsx**

```tsx
// frontend/src/App.tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navigation from './components/Navigation'
import OrderBuilder from './pages/OrderBuilder'
import QueueDashboard from './pages/QueueDashboard'
import MenuPage from './pages/MenuPage'

export default function App() {
  return (
    <BrowserRouter>
      <div
        className="min-h-screen"
        style={{ backgroundColor: 'var(--flavor-bg)', transition: 'background-color 0.4s' }}
      >
        {/* Decorative background blob — top-right, changes color with flavor */}
        <div
          className="blob fixed pointer-events-none z-0"
          style={{
            top: '-10%',
            right: '-10%',
            width: '40vw',
            height: '40vw',
            backgroundColor: 'var(--flavor-primary)',
            opacity: 0.28,
            transition: 'background-color 0.4s',
          }}
        />

        <Navigation />

        <main className="relative z-10 max-w-7xl mx-auto px-6 py-12">
          <Routes>
            <Route path="/" element={<Navigate to="/order" replace />} />
            <Route path="/order" element={<OrderBuilder />} />
            <Route path="/queue" element={<QueueDashboard />} />
            <Route path="/menu" element={<MenuPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
```

**Step 2: Visual check**

Confirm a softly morphing blob appears in the top-right of the viewport on all pages.

**Step 3: Commit**

```bash
git add frontend/src/App.tsx && git commit -m "feat: add global flavor-reactive background + decorative blob"
```

---

### Task 5: FlavorCard — Blob Circular Cards

**Files:**
- Modify: `frontend/src/components/FlavorCard.tsx`

**Step 1: Replace FlavorCard.tsx**

```tsx
// frontend/src/components/FlavorCard.tsx
import { motion } from 'framer-motion'
import type { Flavor } from '../types'
import { FLAVOR_THEMES } from '../hooks/useFlavorTheme'

interface Props {
  flavor: Flavor
  selected: boolean
  onSelect: (flavor: Flavor) => void
}

export default function FlavorCard({ flavor, selected, onSelect }: Props) {
  const theme = FLAVOR_THEMES[flavor.name] ?? { primary: '#FFB86C', accent: '#E07B30', bg: '#FFF8EE' }

  return (
    <motion.button
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.96 }}
      onClick={() => onSelect(flavor)}
      className="relative flex flex-col items-center justify-center cursor-pointer"
      style={{ outline: 'none', background: 'none', border: 'none' }}
    >
      <motion.div
        className="blob flex flex-col items-center justify-center p-4"
        style={{ width: '140px', height: '140px' }}
        animate={{
          backgroundColor: theme.primary,
          boxShadow: selected
            ? `6px 8px 0 0 ${theme.accent}`
            : '4px 6px 0 0 rgba(26,26,46,0.12)',
          border: selected ? `3px solid ${theme.accent}` : '3px solid transparent',
        }}
        transition={{ duration: 0.25 }}
      >
        <span style={{ fontSize: '1.75rem' }}>🍦</span>
        <span
          className="text-center leading-tight mt-1"
          style={{
            fontFamily: "'Alfa Slab One', Georgia, serif",
            fontSize: '0.72rem',
            color: '#1A1A2E',
          }}
        >
          {flavor.name}
        </span>
        <span
          className="mt-1"
          style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: '0.7rem', color: theme.accent }}
        >
          ${flavor.price.toFixed(2)}
        </span>
      </motion.div>

      {selected && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
          style={{ backgroundColor: theme.accent, border: '2px solid #FFFFFF' }}
        >
          ✓
        </motion.div>
      )}
    </motion.button>
  )
}
```

**Step 2: Visual check**

On `/order`, Step 0 should show blob-shaped circular flavor cards. Selecting one should update the page accent color.

**Step 3: Commit**

```bash
git add frontend/src/components/FlavorCard.tsx && git commit -m "feat: redesign FlavorCard as blob circular cards with flavor theming"
```

---

### Task 6: SizeSelector — Visual Pill Comparison

**Files:**
- Modify: `frontend/src/components/SizeSelector.tsx`

**Step 1: Replace SizeSelector.tsx**

```tsx
// frontend/src/components/SizeSelector.tsx
import { motion } from 'framer-motion'
import type { Size, Flavor } from '../types'

const SIZE_CONFIG: Record<string, { width: number }> = {
  'Small':  { width: 100 },
  'Medium': { width: 130 },
  'Large':  { width: 165 },
}

interface Props {
  sizes: Size[]
  selected: Size | null
  flavor: Flavor | null
  onSelect: (size: Size) => void
}

export default function SizeSelector({ sizes, selected, flavor, onSelect }: Props) {
  const flavorPrice = flavor?.price ?? 0

  return (
    <div className="flex gap-6 justify-center flex-wrap items-end">
      {sizes.map(size => {
        const cfg = SIZE_CONFIG[size.name] ?? { width: 120 }
        const isSelected = selected?.id === size.id
        const calcPrice = ((flavorPrice) * size.priceMultiplier).toFixed(2)

        return (
          <motion.button
            key={size.id}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => onSelect(size)}
            className="flex flex-col items-center gap-3 cursor-pointer"
            style={{ outline: 'none', background: 'none', border: 'none' }}
          >
            <motion.div
              className="flex flex-col items-center justify-center gap-1 rounded-[28px]"
              animate={{
                backgroundColor: isSelected ? 'var(--flavor-primary)' : '#FFFFFF',
                boxShadow: isSelected
                  ? '4px 5px 0 0 var(--flavor-accent)'
                  : '3px 3px 0 0 rgba(26,26,46,0.10)',
                borderColor: isSelected ? 'var(--flavor-accent)' : '#E5E7EB',
              }}
              transition={{ duration: 0.2 }}
              style={{
                width: `${cfg.width}px`,
                height: `${Math.round(cfg.width * 0.72)}px`,
                border: '3px solid',
                padding: '12px',
              }}
            >
              <span
                style={{
                  fontFamily: "'Alfa Slab One', Georgia, serif",
                  fontSize: `${Math.round(cfg.width * 0.18)}px`,
                  color: isSelected ? '#1A1A2E' : '#6B7280',
                }}
              >
                {size.name}
              </span>
              <span
                style={{
                  fontFamily: 'Nunito, sans-serif',
                  fontWeight: 800,
                  fontSize: '0.75rem',
                  color: isSelected ? '#1A1A2E' : '#9CA3AF',
                }}
              >
                ×{size.priceMultiplier}
              </span>
              {flavor && (
                <span
                  style={{
                    fontFamily: 'Nunito, sans-serif',
                    fontWeight: 800,
                    fontSize: '0.75rem',
                    color: isSelected ? '#1A1A2E' : '#6B7280',
                  }}
                >
                  ${calcPrice}
                </span>
              )}
            </motion.div>
          </motion.button>
        )
      })}
    </div>
  )
}
```

**Step 2: Visual check**

On Step 1, three pill shapes of visually different widths/heights. Selected fills with `--flavor-primary`.

**Step 3: Commit**

```bash
git add frontend/src/components/SizeSelector.tsx && git commit -m "feat: redesign SizeSelector as graduated pill shapes"
```

---

### Task 7: ToppingChip — Bold Chips with Offset Shadow

**Files:**
- Modify: `frontend/src/components/ToppingChip.tsx`

**Step 1: Replace ToppingChip.tsx**

```tsx
// frontend/src/components/ToppingChip.tsx
import { motion } from 'framer-motion'
import type { Topping } from '../types'

const TOPPING_EMOJIS: Record<string, string> = {
  'Sprinkles':        '🌈',
  'Nuts':             '🥜',
  'Marshmallow':      '☁️',
  'Chocolate Chips':  '🍫',
  'Caramel Drizzle':  '🍯',
  'Berries':          '🫐',
  'Waffle Pieces':    '🧇',
}

interface Props {
  topping: Topping
  selected: boolean
  onToggle: (topping: Topping) => void
}

export default function ToppingChip({ topping, selected, onToggle }: Props) {
  const emoji = TOPPING_EMOJIS[topping.name] ?? '✨'

  return (
    <motion.button
      whileTap={{ scale: 0.92 }}
      onClick={() => onToggle(topping)}
      animate={{
        backgroundColor: selected ? 'var(--flavor-primary)' : '#FFFFFF',
        boxShadow: selected
          ? '3px 3px 0 0 #1A1A2E'
          : '2px 2px 0 0 rgba(26,26,46,0.08)',
      }}
      transition={{ duration: 0.15 }}
      className="px-4 py-2.5 rounded-full cursor-pointer flex items-center gap-1.5"
      style={{
        border: selected ? '2px solid #1A1A2E' : '2px solid #E5E7EB',
        outline: 'none',
      }}
    >
      <span>{emoji}</span>
      <span
        style={{
          fontFamily: 'Nunito, sans-serif',
          fontWeight: 800,
          fontSize: '0.875rem',
          color: selected ? '#1A1A2E' : '#374151',
        }}
      >
        {topping.name}
      </span>
      <span
        style={{
          fontFamily: 'Nunito, sans-serif',
          fontWeight: 800,
          fontSize: '0.75rem',
          color: selected ? '#1A1A2E' : '#9CA3AF',
        }}
      >
        +${topping.price.toFixed(2)}
      </span>
    </motion.button>
  )
}
```

**Step 2: Visual check**

On Step 2, chips show emoji + hard black offset shadow when selected.

**Step 3: Commit**

```bash
git add frontend/src/components/ToppingChip.tsx && git commit -m "feat: redesign ToppingChip with emoji + hard offset shadow"
```

---

### Task 8: OrderSummaryCard — Blob-Shaped Sticky Card

**Files:**
- Modify: `frontend/src/components/OrderSummaryCard.tsx`

**Step 1: Replace OrderSummaryCard.tsx**

```tsx
// frontend/src/components/OrderSummaryCard.tsx
import { motion, AnimatePresence } from 'framer-motion'
import type { Flavor, Size, Topping } from '../types'

interface Props {
  flavor: Flavor | null
  size: Size | null
  toppings: Topping[]
  customerName: string
  pickupTime: string
  totalPrice: number
}

export default function OrderSummaryCard({ flavor, size, toppings, customerName, pickupTime, totalPrice }: Props) {
  return (
    <div
      className="sticky top-24 p-6"
      style={{
        backgroundColor: 'var(--flavor-bg)',
        border: '3px solid var(--flavor-primary)',
        borderRadius: '40% 60% 55% 45% / 45% 40% 60% 55%',
        boxShadow: '6px 8px 0 0 var(--flavor-accent)',
        transition: 'border-color 0.4s, box-shadow 0.4s, background-color 0.4s',
      }}
    >
      <h2
        className="text-xl mb-4 text-center"
        style={{ fontFamily: "'Alfa Slab One', Georgia, serif", color: 'var(--flavor-accent)', transition: 'color 0.4s' }}
      >
        Your Order
      </h2>

      <div className="flex justify-center mb-5">
        <motion.div
          animate={{ scale: flavor ? 1 : 0.8, rotate: flavor ? 0 : -10 }}
          className="text-5xl"
        >
          🍦
        </motion.div>
      </div>

      <div className="space-y-2.5 text-sm">
        <SummaryRow label="Flavor" value={flavor?.name} />
        <SummaryRow label="Size" value={size?.name} />
        <SummaryRow
          label="Toppings"
          value={toppings.length > 0 ? toppings.map(t => t.name).join(', ') : 'None'}
        />
        <AnimatePresence>
          {customerName && <SummaryRow key="name" label="Name" value={customerName} />}
          {pickupTime && <SummaryRow key="time" label="Pickup" value={pickupTime} />}
        </AnimatePresence>
      </div>

      <div
        className="mt-5 pt-4 flex justify-between items-center"
        style={{ borderTop: '2px dashed var(--flavor-primary)', transition: 'border-color 0.4s' }}
      >
        <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#9CA3AF', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Total
        </span>
        <motion.span
          key={totalPrice}
          initial={{ scale: 1.3 }}
          animate={{ scale: 1 }}
          style={{
            fontFamily: "'Alfa Slab One', Georgia, serif",
            fontSize: '1.5rem',
            color: 'var(--flavor-accent)',
            transition: 'color 0.4s',
          }}
        >
          ${totalPrice.toFixed(2)}
        </motion.span>
      </div>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex justify-between items-start gap-2"
    >
      <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: '0.7rem', color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em', flexShrink: 0 }}>
        {label}
      </span>
      <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#1A1A2E', textAlign: 'right' }}>
        {value ?? '—'}
      </span>
    </motion.div>
  )
}
```

**Step 2: Visual check**

Sidebar card has an organic blob border-radius that shifts with flavor color.

**Step 3: Commit**

```bash
git add frontend/src/components/OrderSummaryCard.tsx && git commit -m "feat: redesign OrderSummaryCard as blob-shaped sticky card"
```

---

### Task 9: QueueStatsBar — Pill Badge Stats

**Files:**
- Modify: `frontend/src/components/QueueStatsBar.tsx`

**Step 1: Replace QueueStatsBar.tsx**

```tsx
// frontend/src/components/QueueStatsBar.tsx
import type { QueueStatus } from '../types'

interface Props { status: QueueStatus }

export default function QueueStatsBar({ status }: Props) {
  const stats = [
    { label: 'Pending',    value: status.pendingCount,        emoji: '📋', color: '#FF6B8A', accent: '#FF3366' },
    { label: 'Avg prep',   value: `${status.nextOrderPrepTime}m`, emoji: '⏱', color: '#FFB86C', accent: '#E07B30' },
    { label: 'Done today', value: status.completedToday,      emoji: '✅', color: '#4DFFC0', accent: '#00C9A0' },
  ]

  return (
    <div className="flex gap-3 mb-8 flex-wrap">
      {stats.map(({ label, value, emoji, color, accent }) => (
        <div
          key={label}
          className="flex items-center gap-2.5 px-5 py-3 rounded-full"
          style={{
            backgroundColor: '#FFFFFF',
            border: `3px solid ${color}`,
            boxShadow: `3px 3px 0 0 ${accent}`,
          }}
        >
          <span>{emoji}</span>
          <span
            style={{
              fontFamily: "'Alfa Slab One', Georgia, serif",
              fontSize: '1.25rem',
              color: accent,
            }}
          >
            {value}
          </span>
          <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 700, color: '#6B7280', fontSize: '0.85rem' }}>
            {label}
          </span>
        </div>
      ))}
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add frontend/src/components/QueueStatsBar.tsx && git commit -m "feat: redesign QueueStatsBar as hard-shadow pill badges"
```

---

### Task 10: OrderCard — Status-Colored Left Border

**Files:**
- Modify: `frontend/src/components/OrderCard.tsx`

**Step 1: Replace OrderCard.tsx**

```tsx
// frontend/src/components/OrderCard.tsx
import { motion } from 'framer-motion'
import type { Order } from '../types'

interface Props {
  order: Order
  onComplete?: (id: number) => void
  onCancel?: (id: number) => void
  isPending?: boolean
}

export default function OrderCard({ order, onComplete, onCancel, isPending }: Props) {
  const isCompleted = order.completed

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={isCompleted ? '' : 'pending-pulse'}
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '20px',
        borderLeft: `5px solid ${isCompleted ? '#4DFFC0' : '#FF6B8A'}`,
        padding: '1rem 1.25rem',
        opacity: isCompleted ? 0.72 : 1,
      }}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: '0.7rem', color: '#9CA3AF' }}>
            #{order.id}
          </span>
          <h3 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '1.1rem', color: '#1A1A2E' }}>
            {order.customerName}
          </h3>
        </div>
        <span
          className="px-3 py-1 rounded-full"
          style={{
            fontFamily: 'Nunito, sans-serif',
            fontWeight: 800,
            fontSize: '0.75rem',
            backgroundColor: isCompleted ? '#EFFFFA' : '#FFF0F4',
            color: isCompleted ? '#00C9A0' : '#FF3366',
          }}
        >
          {isCompleted ? '✓ Done' : `${order.estimatedPrepTime} min`}
        </span>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-xs font-extrabold text-gray-600">
          🍦 {order.flavor.name}
        </span>
        <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-xs font-extrabold text-gray-600">
          {order.size.name}
        </span>
        {order.toppings.map(t => (
          <span key={t.id} className="px-2.5 py-0.5 rounded-full bg-gray-100 text-xs font-extrabold text-gray-600">
            {t.name}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <div>
          <span style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '1rem', color: '#E07B30' }}>
            ${order.totalPrice.toFixed(2)}
          </span>
          <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 700, fontSize: '0.75rem', color: '#9CA3AF', marginLeft: '0.5rem' }}>
            🕐 {order.pickupTime}
          </span>
        </div>

        {!isCompleted && onComplete && onCancel && (
          <div className="flex gap-2">
            <button
              onClick={() => onCancel(order.id)}
              disabled={isPending}
              style={{
                padding: '0.375rem 0.875rem',
                borderRadius: '9999px',
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 800,
                fontSize: '0.75rem',
                border: '2px solid #FF6B8A',
                color: '#FF6B8A',
                backgroundColor: 'transparent',
                cursor: isPending ? 'not-allowed' : 'pointer',
                opacity: isPending ? 0.5 : 1,
              }}
            >
              Cancel
            </button>
            <button
              onClick={() => onComplete(order.id)}
              disabled={isPending}
              style={{
                padding: '0.375rem 0.875rem',
                borderRadius: '9999px',
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 800,
                fontSize: '0.75rem',
                backgroundColor: '#4DFFC0',
                border: '2px solid #1A1A2E',
                color: '#1A1A2E',
                boxShadow: '2px 2px 0 0 #1A1A2E',
                cursor: isPending ? 'not-allowed' : 'pointer',
                opacity: isPending ? 0.5 : 1,
              }}
            >
              Mark Done ✓
            </button>
          </div>
        )}
      </div>
    </motion.div>
  )
}
```

**Step 2: Commit**

```bash
git add frontend/src/components/OrderCard.tsx && git commit -m "feat: redesign OrderCard with status left-border and action pills"
```

---

### Task 11: OrderBuilder — Step Pills + Confetti Success

**Files:**
- Modify: `frontend/src/pages/OrderBuilder.tsx`

**Step 1: Replace OrderBuilder.tsx**

```tsx
// frontend/src/pages/OrderBuilder.tsx
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFlavors, useSizes, useToppings } from '../hooks/useMenu'
import { usePlaceOrder } from '../hooks/useOrders'
import { useFlavorTheme, FLAVOR_THEMES } from '../hooks/useFlavorTheme'
import FlavorCard from '../components/FlavorCard'
import SizeSelector from '../components/SizeSelector'
import ToppingChip from '../components/ToppingChip'
import OrderSummaryCard from '../components/OrderSummaryCard'
import type { Flavor, Size, Topping } from '../types'

const STEPS = ['Flavor', 'Size', 'Toppings', 'Details']
const CONFETTI_COLORS = ['#FFE14D', '#FF6B8A', '#4DFFC0', '#FFB86C', '#FF3366', '#00C9A0', '#D4855A']

const nowTime = () => {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

function ConfettiBurst({ colors }: { colors: string[] }) {
  const pieces = Array.from({ length: 40 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    delay: Math.random() * 1.5,
    duration: 2 + Math.random() * 2,
    color: colors[i % colors.length],
    size: 6 + Math.random() * 10,
    rotation: Math.random() * 360,
    isCircle: i % 3 === 0,
  }))

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 9999 }}>
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.x}%`,
            top: 0,
            backgroundColor: p.color,
            width: `${p.size}px`,
            height: `${p.size}px`,
            borderRadius: p.isCircle ? '50%' : '2px',
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotation}deg)`,
          }}
        />
      ))}
    </div>
  )
}

export default function OrderBuilder() {
  const [step, setStep] = useState(0)
  const [flavor, setFlavor] = useState<Flavor | null>(null)
  const [size, setSize] = useState<Size | null>(null)
  const [toppings, setToppings] = useState<Topping[]>([])
  const [customerName, setCustomerName] = useState('')
  const [pickupTime, setPickupTime] = useState('')
  const [success, setSuccess] = useState(false)

  useFlavorTheme(flavor)

  const { data: flavors = [], isLoading: loadingFlavors } = useFlavors()
  const { data: sizes = [], isLoading: loadingSizes } = useSizes()
  const { data: allToppings = [], isLoading: loadingToppings } = useToppings()
  const placeOrder = usePlaceOrder()

  const totalPrice = flavor && size
    ? (flavor.price + toppings.reduce((sum, t) => sum + t.price, 0)) * size.priceMultiplier
    : 0

  const toggleTopping = (t: Topping) =>
    setToppings(prev => prev.some(x => x.id === t.id) ? prev.filter(x => x.id !== t.id) : [...prev, t])

  const canAdvance = () => {
    if (step === 0) return flavor !== null
    if (step === 1) return size !== null
    if (step === 2) return true
    return customerName.trim().length > 0 && pickupTime.length > 0 && pickupTime >= nowTime()
  }

  const handleSubmit = async () => {
    if (!flavor || !size) return
    await placeOrder.mutateAsync({
      customerName: customerName.trim(),
      flavorId: flavor.id,
      sizeId: size.id,
      toppingIds: toppings.map(t => t.id),
      pickupTime: pickupTime.trim(),
    })
    setSuccess(true)
  }

  if (success) {
    const theme = flavor ? (FLAVOR_THEMES[flavor.name] ?? { accent: '#E07B30' }) : { accent: '#E07B30' }
    return (
      <>
        <ConfettiBurst colors={CONFETTI_COLORS} />
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center min-h-[60vh] gap-6 text-center"
        >
          <motion.div
            animate={{ y: [0, -14, 0] }}
            transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
            style={{ fontSize: '5rem' }}
          >
            🍦
          </motion.div>
          <h2 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '3rem', color: theme.accent }}>
            Order Placed!
          </h2>
          <p style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#6B7280', fontSize: '1.1rem' }}>
            Your ice cream is being made, {customerName}! 🎉
          </p>
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="btn-primary mt-2"
            onClick={() => {
              setSuccess(false); setStep(0); setFlavor(null)
              setSize(null); setToppings([]); setCustomerName(''); setPickupTime('')
            }}
          >
            Order Another 🍨
          </motion.button>
        </motion.div>
      </>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
      {/* Left: Step form */}
      <div className="lg:col-span-2">
        {/* Step indicator pills */}
        <div className="flex gap-2 mb-10 flex-wrap">
          {STEPS.map((label, i) => (
            <motion.button
              key={label}
              onClick={() => i < step && setStep(i)}
              animate={{
                backgroundColor: i === step ? 'var(--flavor-primary)' : i < step ? '#4DFFC0' : '#E5E7EB',
                scale: i === step ? 1.05 : 1,
              }}
              style={{
                boxShadow: i === step ? '3px 3px 0 0 var(--flavor-accent)' : 'none',
                padding: '0.5rem 1rem',
                borderRadius: '9999px',
                fontFamily: 'Nunito, sans-serif',
                fontWeight: 800,
                fontSize: '0.85rem',
                color: i <= step ? '#1A1A2E' : '#9CA3AF',
                cursor: i < step ? 'pointer' : 'default',
                outline: 'none',
                border: 'none',
                display: 'flex',
                alignItems: 'center',
                gap: '0.375rem',
                transition: 'box-shadow 0.2s',
              }}
            >
              <span>{i < step ? '✓' : i + 1}</span>
              <span>{label}</span>
            </motion.button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.22 }}
          >
            {/* Step 0: Flavor */}
            {step === 0 && (
              <div>
                <h2 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '2rem', color: '#1A1A2E', marginBottom: '0.25rem' }}>
                  Pick your flavor
                </h2>
                <p style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#9CA3AF', marginBottom: '2rem' }}>
                  Choose one of our premium scoops
                </p>
                {loadingFlavors ? <BlobSkeleton /> : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 justify-items-center">
                    {flavors.map(f => (
                      <FlavorCard key={f.id} flavor={f} selected={flavor?.id === f.id} onSelect={setFlavor} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 1: Size */}
            {step === 1 && (
              <div>
                <h2 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '2rem', color: '#1A1A2E', marginBottom: '0.25rem' }}>
                  Choose your size
                </h2>
                <p style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#9CA3AF', marginBottom: '2rem' }}>
                  Bigger is always better
                </p>
                {loadingSizes ? <BlobSkeleton /> : (
                  <SizeSelector sizes={sizes} selected={size} flavor={flavor} onSelect={setSize} />
                )}
              </div>
            )}

            {/* Step 2: Toppings */}
            {step === 2 && (
              <div>
                <h2 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '2rem', color: '#1A1A2E', marginBottom: '0.25rem' }}>
                  Add toppings
                </h2>
                <p style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#9CA3AF', marginBottom: '2rem' }}>
                  Select as many as you'd like
                </p>
                {loadingToppings ? <BlobSkeleton /> : (
                  <div className="flex flex-wrap gap-3">
                    {allToppings.map(t => (
                      <ToppingChip
                        key={t.id}
                        topping={t}
                        selected={toppings.some(x => x.id === t.id)}
                        onToggle={toggleTopping}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Details */}
            {step === 3 && (
              <div>
                <h2 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '2rem', color: '#1A1A2E', marginBottom: '0.25rem' }}>
                  Your details
                </h2>
                <p style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#9CA3AF', marginBottom: '2rem' }}>
                  Almost there!
                </p>
                <div className="space-y-5 max-w-sm">
                  <div>
                    <label style={{ display: 'block', fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#374151', marginBottom: '0.5rem' }}>
                      Your name
                    </label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      placeholder="e.g. Alice"
                      style={{
                        width: '100%',
                        border: `3px solid ${customerName ? 'var(--flavor-accent)' : '#E5E7EB'}`,
                        borderRadius: '16px',
                        padding: '0.875rem 1.25rem',
                        fontFamily: 'Nunito, sans-serif',
                        fontWeight: 600,
                        fontSize: '1rem',
                        outline: 'none',
                        transition: 'border-color 0.2s',
                        backgroundColor: '#FFFFFF',
                        boxSizing: 'border-box',
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: 'block', fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#374151', marginBottom: '0.5rem' }}>
                      Pickup time
                    </label>
                    <input
                      type="time"
                      value={pickupTime}
                      min={nowTime()}
                      onChange={e => setPickupTime(e.target.value)}
                      style={{
                        width: '100%',
                        border: `3px solid ${pickupTime && pickupTime >= nowTime() ? 'var(--flavor-accent)' : '#E5E7EB'}`,
                        borderRadius: '16px',
                        padding: '0.875rem 1.25rem',
                        fontFamily: 'Nunito, sans-serif',
                        fontWeight: 600,
                        fontSize: '1rem',
                        outline: 'none',
                        transition: 'border-color 0.2s',
                        backgroundColor: '#FFFFFF',
                        boxSizing: 'border-box',
                      }}
                    />
                    {pickupTime && pickupTime < nowTime() && (
                      <p style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#FF3366', fontSize: '0.875rem', marginTop: '0.375rem' }}>
                        Pickup time cannot be in the past
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-10">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={() => setStep(s => s - 1)}
            disabled={step === 0}
            style={{
              padding: '0.875rem 1.75rem',
              borderRadius: '9999px',
              fontFamily: 'Nunito, sans-serif',
              fontWeight: 800,
              border: '3px solid #E5E7EB',
              color: '#6B7280',
              backgroundColor: 'transparent',
              opacity: step === 0 ? 0.35 : 1,
              cursor: step === 0 ? 'not-allowed' : 'pointer',
              outline: 'none',
            }}
          >
            ← Back
          </motion.button>

          {step < STEPS.length - 1 ? (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setStep(s => s + 1)}
              disabled={!canAdvance()}
              className="btn-primary"
            >
              Continue →
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleSubmit}
              disabled={!canAdvance() || placeOrder.isPending}
              className="btn-primary"
              style={{
                backgroundColor: '#FF6B8A',
                boxShadow: '4px 4px 0 0 #FF3366',
              }}
            >
              {placeOrder.isPending ? 'Placing...' : 'Place Order 🍦'}
            </motion.button>
          )}
        </div>
      </div>

      {/* Right: summary */}
      <div className="lg:col-span-1">
        <OrderSummaryCard
          flavor={flavor}
          size={size}
          toppings={toppings}
          customerName={customerName}
          pickupTime={pickupTime}
          totalPrice={totalPrice}
        />
      </div>
    </div>
  )
}

function BlobSkeleton() {
  return (
    <div className="flex gap-5">
      {[1, 2, 3].map(i => (
        <div
          key={i}
          className="animate-pulse"
          style={{
            width: '140px',
            height: '140px',
            borderRadius: '60% 40% 55% 45% / 45% 55% 40% 60%',
            backgroundColor: '#E5E7EB',
          }}
        />
      ))}
    </div>
  )
}
```

**Step 2: Visual check**

- Step 0: blob flavor cards, selecting one changes page accent
- Step pill for current step has hard shadow
- Success state shows confetti + bouncing ice cream + "Order Placed!"

**Step 3: Commit**

```bash
git add frontend/src/pages/OrderBuilder.tsx && git commit -m "feat: redesign OrderBuilder with step pills, blob skeletons, confetti success"
```

---

### Task 12: QueueDashboard — Decorative Blob + Redesigned Columns

**Files:**
- Modify: `frontend/src/pages/QueueDashboard.tsx`

**Step 1: Replace QueueDashboard.tsx**

```tsx
// frontend/src/pages/QueueDashboard.tsx
import { AnimatePresence } from 'framer-motion'
import { useOrders, useQueueStatus, useCompleteOrder, useCancelOrder } from '../hooks/useOrders'
import { useOrderQueue } from '../hooks/useOrderQueue'
import OrderCard from '../components/OrderCard'
import QueueStatsBar from '../components/QueueStatsBar'

export default function QueueDashboard() {
  const { data: pendingData = [] } = useOrders(false)
  const { data: completedData = [] } = useOrders(true)
  const { data: queueStatus } = useQueueStatus()

  const liveOrders = useOrderQueue([...pendingData, ...completedData])
  const pendingOrders = liveOrders.filter(o => !o.completed)
  const completedOrders = liveOrders.filter(o => o.completed)

  const completeOrder = useCompleteOrder()
  const cancelOrder = useCancelOrder()

  return (
    <div className="relative">
      {/* Decorative blob — mint green, bottom-left */}
      <div
        className="blob-2 fixed pointer-events-none"
        style={{
          bottom: '-5%',
          left: '-8%',
          width: '30vw',
          height: '30vw',
          backgroundColor: '#4DFFC0',
          opacity: 0.18,
          zIndex: 0,
        }}
      />

      <div className="relative" style={{ zIndex: 1 }}>
        <div className="mb-6">
          <h1 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '2.5rem', color: '#1A1A2E', marginBottom: '0.25rem' }}>
            Live Queue
          </h1>
          <p style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 700, color: '#9CA3AF' }}>
            Updates in real-time via WebSocket
          </p>
        </div>

        {queueStatus && <QueueStatsBar status={queueStatus} />}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Pending column */}
          <div>
            <h2
              className="mb-4 flex items-center gap-2"
              style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '1.25rem', color: '#FF3366' }}
            >
              <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: '#FF6B8A' }} />
              PENDING ({pendingOrders.length})
            </h2>
            <div className="space-y-3 min-h-[120px]">
              <AnimatePresence>
                {pendingOrders.length === 0 && (
                  <div
                    className="text-center py-16 rounded-3xl"
                    style={{ border: '3px dashed #FFB8C8' }}
                  >
                    <div style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '2rem' }}>🍦</div>
                    <p style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#9CA3AF', marginTop: '0.5rem' }}>
                      No pending orders!
                    </p>
                  </div>
                )}
                {pendingOrders.map(order => (
                  <OrderCard
                    key={order.id}
                    order={order}
                    onComplete={id => completeOrder.mutate(id)}
                    onCancel={id => cancelOrder.mutate(id)}
                    isPending={completeOrder.isPending || cancelOrder.isPending}
                  />
                ))}
              </AnimatePresence>
            </div>
          </div>

          {/* Completed column */}
          <div>
            <h2
              className="mb-4 flex items-center gap-2"
              style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '1.25rem', color: '#00C9A0' }}
            >
              <span className="w-3 h-3 rounded-full inline-block" style={{ backgroundColor: '#4DFFC0' }} />
              DONE ({completedOrders.length})
            </h2>
            <div className="space-y-3 min-h-[120px]">
              <AnimatePresence>
                {completedOrders.length === 0 && (
                  <div
                    className="text-center py-16 rounded-3xl"
                    style={{ border: '3px dashed #B8F5E8' }}
                  >
                    <p style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#9CA3AF' }}>
                      No completed orders yet
                    </p>
                  </div>
                )}
                {completedOrders.map(order => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
```

**Step 2: Commit**

```bash
git add frontend/src/pages/QueueDashboard.tsx && git commit -m "feat: redesign QueueDashboard with mint blob + bold column headers"
```

---

### Task 13: MenuPage — Flavor Circles + Size Comparison

**Files:**
- Modify: `frontend/src/pages/MenuPage.tsx`

**Step 1: Replace MenuPage.tsx**

```tsx
// frontend/src/pages/MenuPage.tsx
import { useFlavors, useSizes, useToppings } from '../hooks/useMenu'
import { FLAVOR_THEMES } from '../hooks/useFlavorTheme'

const TOPPING_EMOJIS: Record<string, string> = {
  'Sprinkles':       '🌈',
  'Nuts':            '🥜',
  'Marshmallow':     '☁️',
  'Chocolate Chips': '🍫',
  'Caramel Drizzle': '🍯',
  'Berries':         '🫐',
  'Waffle Pieces':   '🧇',
}

const SIZE_DIAMETER: Record<string, number> = {
  'Small': 64, 'Medium': 88, 'Large': 112,
}

export default function MenuPage() {
  const { data: flavors = [], isLoading: lf } = useFlavors()
  const { data: toppings = [], isLoading: lt } = useToppings()
  const { data: sizes = [], isLoading: ls } = useSizes()

  return (
    <div>
      <h1 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '2.75rem', color: '#1A1A2E', marginBottom: '0.25rem' }}>
        Our Menu
      </h1>
      <p style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#9CA3AF', marginBottom: '3rem' }}>
        Premium ingredients, handcrafted scoops
      </p>

      {/* Flavors */}
      <section className="mb-14">
        <h2 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '1.5rem', color: '#1A1A2E', marginBottom: '1.5rem' }}>
          🍦 Flavors
        </h2>
        {lf ? <BlobSkeleton /> : (
          <div className="flex flex-wrap gap-6">
            {flavors.map(flavor => {
              const theme = FLAVOR_THEMES[flavor.name] ?? { primary: '#FFB86C', accent: '#E07B30' }
              return (
                <div key={flavor.id} className="flex flex-col items-center gap-2">
                  <div
                    className="blob flex flex-col items-center justify-center p-4"
                    style={{
                      width: '120px',
                      height: '120px',
                      backgroundColor: theme.primary,
                      boxShadow: `4px 5px 0 0 ${theme.accent}`,
                    }}
                  >
                    <span style={{ fontSize: '1.5rem' }}>🍦</span>
                    <span
                      className="text-center leading-tight mt-1"
                      style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '0.62rem', color: '#1A1A2E' }}
                    >
                      {flavor.name}
                    </span>
                  </div>
                  <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: '0.875rem', color: theme.accent }}>
                    ${flavor.price.toFixed(2)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Sizes */}
      <section className="mb-14">
        <h2 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '1.5rem', color: '#1A1A2E', marginBottom: '1.5rem' }}>
          📏 Sizes
        </h2>
        {ls ? <BlobSkeleton /> : (
          <div className="flex gap-8 items-end">
            {sizes.map(size => {
              const d = SIZE_DIAMETER[size.name] ?? 80
              return (
                <div key={size.id} className="flex flex-col items-center gap-2">
                  <div
                    className="rounded-full flex items-center justify-center"
                    style={{
                      width: d,
                      height: d,
                      backgroundColor: 'var(--flavor-primary)',
                      boxShadow: '3px 4px 0 0 var(--flavor-accent)',
                      border: '3px solid #1A1A2E',
                      transition: 'background-color 0.4s',
                    }}
                  >
                    <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: '0.75rem', color: '#1A1A2E' }}>
                      ×{size.priceMultiplier}
                    </span>
                  </div>
                  <span style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '0.9rem', color: '#1A1A2E' }}>
                    {size.name}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Toppings */}
      <section>
        <h2 style={{ fontFamily: "'Alfa Slab One', Georgia, serif", fontSize: '1.5rem', color: '#1A1A2E', marginBottom: '1.5rem' }}>
          ✨ Toppings
        </h2>
        {lt ? <BlobSkeleton /> : (
          <div className="flex flex-wrap gap-3">
            {toppings.map(topping => (
              <div
                key={topping.id}
                className="flex items-center gap-2 px-4 py-2.5 rounded-full"
                style={{
                  backgroundColor: '#FFFFFF',
                  border: '2px solid #E5E7EB',
                  boxShadow: '2px 2px 0 0 rgba(26,26,46,0.08)',
                }}
              >
                <span>{TOPPING_EMOJIS[topping.name] ?? '✨'}</span>
                <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, color: '#374151', fontSize: '0.875rem' }}>
                  {topping.name}
                </span>
                <span style={{ fontFamily: 'Nunito, sans-serif', fontWeight: 800, fontSize: '0.8rem', color: '#E07B30' }}>
                  +${topping.price.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function BlobSkeleton() {
  return (
    <div className="flex gap-5">
      {[1, 2, 3].map(i => (
        <div
          key={i}
          className="animate-pulse"
          style={{ width: '120px', height: '120px', borderRadius: '60% 40% 55% 45% / 45% 55% 40% 60%', backgroundColor: '#E5E7EB' }}
        />
      ))}
    </div>
  )
}
```

**Step 2: Visual check**

Menu shows blob flavor cards, graduated size circles, topping chip pills with emojis.

**Step 3: Final lint check**

```bash
cd frontend && npm run lint
```
Expected: 0 errors.

**Step 4: Commit**

```bash
git add frontend/src/pages/MenuPage.tsx && git commit -m "feat: redesign MenuPage with flavor blobs, size circles, topping chips"
```

---

### Task 14: End-to-End Visual Verification

**Step 1: Start dev server**

```bash
cd frontend && npm run dev
```

**Step 2: Verify each page**

Open `http://localhost:5173` and check:

| Check | Expected |
|-------|----------|
| Body background | Soft cream `#FFF9F5` (default) |
| Background blob | Top-right, softly morphing, warm orange |
| Nav logo | `Alfa Slab One`, orange text |
| Nav active link | Filled pill with `#FFB86C` + offset shadow |
| `/order` Step 0 | Blob-shaped flavor cards |
| Selecting Strawberry | Page turns pink-coral within 0.4s |
| Selecting Mint | Page turns spearmint green |
| Step indicator pills | Current step has fill + shadow |
| Step 1 | Three graduated pill shapes |
| Step 2 | Chips with emojis + hard black shadow when selected |
| Step 3 | Inputs with flavor-accent border on focus/value |
| Summary sidebar | Blob border-radius card |
| Submit success | Confetti + bouncing 🍦 + "Order Placed!" in Alfa Slab One |
| `/queue` | Bold "PENDING" / "DONE" headers; pending cards pulse |
| `/menu` | Blob flavor cards, graduated circles, chip pills |

**Step 3: Final commit**

```bash
git add -A && git commit -m "feat: complete Sorbet Summer frontend redesign

- Flavor-reactive CSS custom property theming (--flavor-primary/accent/bg)
- Alfa Slab One display font + Nunito body
- Organic blob shapes with CSS morph animation
- Bold hard-offset box shadows throughout
- Confetti burst on order success
- Redesigned: Navigation, FlavorCard, SizeSelector, ToppingChip,
  OrderSummaryCard, QueueStatsBar, OrderCard, OrderBuilder,
  QueueDashboard, MenuPage"
```
