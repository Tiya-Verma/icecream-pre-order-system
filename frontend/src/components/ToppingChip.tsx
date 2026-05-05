import type { Topping } from '../types'

interface Props {
  topping: Topping
  selected: boolean
  onToggle: (topping: Topping) => void
}

/**
 * Map topping names to Phosphor glyphs for the UI chrome indicator.
 * Per Scoops design rules, icons are for chrome only — never a substitute
 * for ice cream photography, which is handled by FlavorCard.
 */
const TOPPING_ICONS: Record<string, string> = {
  'Sprinkles': 'ph-confetti',
  'Nuts': 'ph-circle-half-tilt',
  'Marshmallow': 'ph-cloud',
  'Chocolate Chips': 'ph-cookie',
  'Caramel Drizzle': 'ph-drop',
  'Berries': 'ph-heart',
  'Waffle Pieces': 'ph-grid-four',
}

/**
 * Pill-shaped selectable chip for toppings. Per Scoops design:
 *  - default: tinted tag with muted text
 *  - selected: pink fill + white text + check icon
 *  - hover: lifts 2px, deepens shadow
 */
export default function ToppingChip({ topping, selected, onToggle }: Props) {
  const iconName = TOPPING_ICONS[topping.name] ?? 'ph-sparkle'

  return (
    <button
      type="button"
      onClick={() => onToggle(topping)}
      aria-pressed={selected}
      className="group inline-flex items-center gap-2.5 pl-3 pr-4 py-2.5 rounded-full cursor-pointer transition-all duration-150"
      style={{
        background: selected ? 'var(--accent)' : 'var(--surface1)',
        border: `1px solid ${selected ? 'var(--accent)' : 'var(--border)'}`,
        boxShadow: selected ? 'var(--shadow-1)' : 'none',
        color: selected ? '#FFF' : 'var(--text1)',
        transitionTimingFunction: 'var(--ease-fast)',
      }}
      onMouseEnter={(e) => {
        if (!selected) (e.currentTarget.style.borderColor = 'var(--border-visible)')
      }}
      onMouseLeave={(e) => {
        if (!selected) (e.currentTarget.style.borderColor = 'var(--border)')
      }}
    >
      <i
        className={`ph ${iconName}`}
        style={{ fontSize: 16, color: selected ? '#FFF' : 'var(--text2)' }}
        aria-hidden
      />
      <span
        className="font-body text-sm font-medium"
      >
        {topping.name}
      </span>
      <span
        className="font-mono text-xs tabular-nums"
        style={{ color: selected ? 'rgba(255,255,255,0.85)' : 'var(--text3)' }}
      >
        +${topping.price.toFixed(2)}
      </span>
      {selected && (
        <span
          className="ml-1 w-4 h-4 rounded-full flex items-center justify-center"
          style={{ background: 'rgba(255,255,255,0.25)' }}
          aria-hidden
        >
          <i className="ph ph-check" style={{ fontSize: 10 }} />
        </span>
      )}
    </button>
  )
}
