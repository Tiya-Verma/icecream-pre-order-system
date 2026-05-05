import type { Size, Flavor } from '../types'

interface Props {
  sizes: Size[]
  selected: Size | null
  flavor: Flavor | null
  onSelect: (size: Size) => void
}

const SIZE_COPY: Record<string, { tagline: string; servings: string }> = {
  'Small':  { tagline: 'One scoop, same joy',    servings: '~1 scoop · 4 oz' },
  'Medium': { tagline: 'A proper treat',         servings: '~2 scoops · 6 oz' },
  'Large':  { tagline: 'Go big or go home',      servings: '~3 scoops · 9 oz' },
}

/**
 * Size picker — three radio-style cards. Proportions scale visually by
 * size (small → large). Pink border on select, 20px radius.
 */
export default function SizeSelector({ sizes, selected, flavor, onSelect }: Props) {
  const base = flavor?.price ?? 0

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {sizes.map((size, i) => {
        const isSelected = selected?.id === size.id
        const copy = SIZE_COPY[size.name] ?? { tagline: '', servings: '' }
        const price = (base * size.priceMultiplier).toFixed(2)
        // scale a visual indicator from 40% -> 100% across small/medium/large
        const scale = 0.55 + i * 0.22

        return (
          <button
            key={size.id}
            type="button"
            onClick={() => onSelect(size)}
            aria-pressed={isSelected}
            className="relative text-left p-5 rounded-[20px] cursor-pointer transition-all duration-250 overflow-hidden"
            style={{
              background: 'var(--surface1)',
              border: isSelected ? '2px solid var(--accent)' : '1px solid var(--border)',
              boxShadow: isSelected ? 'var(--shadow-2)' : 'var(--shadow-1)',
              padding: isSelected ? '19px' : '20px', // compensate border width
              transitionTimingFunction: 'var(--ease-spring)',
            }}
          >
            {isSelected && (
              <span
                className="absolute top-3 right-3 w-7 h-7 rounded-full flex items-center justify-center"
                style={{ background: 'var(--accent)', color: '#FFF' }}
                aria-hidden
              >
                <i className="ph ph-check" style={{ fontSize: 14 }} />
              </span>
            )}

            {/* visual size indicator — a stack of concentric circles in accent */}
            <div className="h-28 flex items-end justify-center mb-2">
              <div
                className="rounded-full"
                style={{
                  width: `${80 * scale}px`,
                  height: `${80 * scale}px`,
                  background: `radial-gradient(circle at 35% 30%, ${isSelected ? 'var(--accent-subtle)' : 'var(--surface2)'} 0%, ${isSelected ? '#FFC4D5' : 'var(--border)'} 75%)`,
                  boxShadow: isSelected ? '0 8px 20px -8px rgba(255,107,138,0.4)' : '0 4px 12px -6px rgba(0,0,0,0.1)',
                  border: `1px solid ${isSelected ? 'var(--accent)' : 'var(--border-visible)'}`,
                  transition: 'all 220ms var(--ease-fast)',
                }}
              />
            </div>

            <div className="flex items-baseline justify-between mb-1">
              <span className="font-display font-semibold text-xl" style={{ color: 'var(--text1)' }}>
                {size.name}
              </span>
              <span
                className="font-mono text-xs font-medium"
                style={{ color: isSelected ? 'var(--accent)' : 'var(--text3)' }}
              >
                ×{size.priceMultiplier.toFixed(2)}
              </span>
            </div>

            <div className="text-sm font-body" style={{ color: 'var(--text2)' }}>
              {copy.tagline}
            </div>

            <div className="flex items-center justify-between mt-3 pt-3 hairline-top">
              <span className="text-xs font-body" style={{ color: 'var(--text3)' }}>
                {copy.servings}
              </span>
              {flavor && (
                <span
                  className="font-mono text-base font-bold tabular-nums"
                  style={{ color: 'var(--text1)' }}
                >
                  ${price}
                </span>
              )}
            </div>
          </button>
        )
      })}
    </div>
  )
}
