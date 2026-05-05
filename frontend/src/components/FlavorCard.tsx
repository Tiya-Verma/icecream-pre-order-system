import type { Flavor } from '../types'
import { getFlavorPhoto, FLAVOR_TAGS } from '../lib/flavorImages'

interface Props {
  flavor: Flavor
  selected: boolean
  onSelect: (flavor: Flavor) => void
  /** When true, renders the card in a compact grid-friendly size (order builder). */
  compact?: boolean
}

/**
 * Scoops flavor card — real PNG photo on top 60%, content below.
 * 20px radius (signature), pink border on select, hover lifts 4px.
 * Pattern mirrors crumblcookies.ca product cards.
 */
export default function FlavorCard({ flavor, selected, onSelect, compact = false }: Props) {
  const photo = getFlavorPhoto(flavor.name)
  const tag = FLAVOR_TAGS[flavor.name] ?? 'Signature'

  return (
    <button
      type="button"
      onClick={() => onSelect(flavor)}
      aria-pressed={selected}
      aria-label={`Select ${flavor.name}, $${flavor.price.toFixed(2)}`}
      className={`group relative block text-left w-full rounded-[20px] overflow-hidden cursor-pointer transition-all duration-250`}
      style={{
        background: 'var(--surface1)',
        border: selected ? '2px solid var(--accent)' : '1px solid var(--border)',
        boxShadow: selected ? 'var(--shadow-2)' : 'var(--shadow-1)',
        padding: selected ? 0 : 1, // compensate for border width so layout doesn't shift
        transitionTimingFunction: 'var(--ease-spring)',
      }}
    >
      {/* selected check */}
      {selected && (
        <span
          className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full flex items-center justify-center"
          style={{ background: 'var(--accent)', color: '#FFF', boxShadow: 'var(--shadow-1)' }}
          aria-hidden
        >
          <i className="ph ph-check" style={{ fontSize: 14 }} />
        </span>
      )}

      <div
        className={`relative w-full overflow-hidden ${compact ? 'aspect-square' : 'aspect-[4/3]'}`}
        style={{ background: photo.tint }}
      >
        <img
          key={photo.card}
          src={photo.card}
          alt={photo.alt}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
          style={{ transitionTimingFunction: 'var(--ease-fast)' }}
        />
      </div>

      <div className={compact ? 'p-3' : 'p-5'}>
        <div
          className="text-[10px] font-body font-medium uppercase tracking-[0.08em] mb-1"
          style={{ color: 'var(--text3)' }}
        >
          {tag}
        </div>
        <h3
          className={`font-display font-semibold leading-tight ${compact ? 'text-base' : 'text-lg'}`}
          style={{ color: 'var(--text1)' }}
        >
          {flavor.name}
        </h3>
        <div className="flex items-baseline justify-between mt-2">
          <span
            className={`font-mono font-bold tabular-nums ${compact ? 'text-sm' : 'text-base'}`}
            style={{ color: 'var(--text1)' }}
          >
            ${flavor.price.toFixed(2)}
          </span>
          {!compact && (
            <span
              className="text-[10px] font-body font-medium uppercase tracking-[0.08em]"
              style={{ color: selected ? 'var(--accent)' : 'var(--text3)' }}
            >
              {selected ? 'Selected' : 'Tap to pick'}
            </span>
          )}
        </div>
      </div>
    </button>
  )
}
