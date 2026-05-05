import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import { useFlavors, useSizes, useToppings } from '../hooks/useMenu'
import { getFlavorPhoto, FLAVOR_TAGS } from '../lib/flavorImages'

const TOPPING_ICONS: Record<string, string> = {
  'Sprinkles': 'ph-confetti',
  'Nuts': 'ph-circle-half-tilt',
  'Marshmallow': 'ph-cloud',
  'Chocolate Chips': 'ph-cookie',
  'Caramel Drizzle': 'ph-drop',
  'Berries': 'ph-heart',
  'Waffle Pieces': 'ph-grid-four',
}

const SIZE_COPY: Record<string, string> = {
  'Small':  'One scoop · 4 oz',
  'Medium': 'Two scoops · 6 oz',
  'Large':  'Three scoops · 9 oz',
}

/**
 * Menu page — full catalog presented editorial-style:
 *   • Flavor grid (real PNG hero per card)
 *   • Size guide (3 proportional circles)
 *   • Toppings shelf (icon + name + price)
 */
export default function MenuPage() {
  const { data: flavors = [], isLoading: lf } = useFlavors()
  const { data: toppings = [], isLoading: lt } = useToppings()
  const { data: sizes = [], isLoading: ls } = useSizes()

  return (
    <div>
      <header className="mb-16">
        <div
          className="text-[11px] font-body font-medium uppercase tracking-[0.12em] mb-3"
          style={{ color: 'var(--accent)' }}
        >
          <span className="inline-block w-6 h-px mr-2 align-middle" style={{ background: 'var(--accent)' }} />
          The menu
        </div>
        <div className="flex items-baseline justify-between flex-wrap gap-4">
          <h1
            className="font-display font-semibold leading-[1]"
            style={{
              fontSize: 'clamp(2.5rem, 6vw, 4rem)',
              letterSpacing: '-0.015em',
              color: 'var(--text1)',
            }}
          >
            Everything we serve
          </h1>
          <Link to="/order" className="btn btn-primary">
            Start building <i className="ph ph-arrow-right" aria-hidden />
          </Link>
        </div>
        <p
          className="font-body text-lg leading-relaxed mt-4 max-w-2xl"
          style={{ color: 'var(--text2)' }}
        >
          Small batch, spun that morning, served on a fresh waffle cone. Prices are for the base scoop — sizes and toppings stack on top.
        </p>
      </header>

      {/* ─── FLAVORS ───────────────────────── */}
      <section className="mb-24">
        <SectionHeading kicker="01 · Flavors" title="Five handmade flavors" />

        {lf ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-96 rounded-[20px] shimmer" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {flavors.map((f, i) => {
              const photo = getFlavorPhoto(f.name)
              const tag = FLAVOR_TAGS[f.name] ?? 'Signature'
              return (
                <motion.article
                  key={f.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -4 }}
                  className="rounded-[20px] overflow-hidden"
                  style={{
                    background: 'var(--surface1)',
                    border: '1px solid var(--border)',
                    boxShadow: 'var(--shadow-1)',
                  }}
                >
                  <div
                    className="relative aspect-square overflow-hidden"
                    style={{ background: photo.tint }}
                  >
                    <img
                      key={photo.card}
                      src={photo.card}
                      alt={photo.alt}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                    <span
                      className="absolute top-4 left-4 inline-flex items-center px-3 py-1.5 rounded-full"
                      style={{
                        background: 'rgba(255,248,240,0.92)',
                        backdropFilter: 'blur(8px)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <span
                        className="text-[10px] font-body font-medium uppercase tracking-[0.08em]"
                        style={{ color: 'var(--accent)' }}
                      >
                        {tag}
                      </span>
                    </span>
                  </div>
                  <div className="p-6">
                    <h3
                      className="font-display font-semibold text-2xl leading-tight mb-2"
                      style={{ color: 'var(--text1)', letterSpacing: '-0.005em' }}
                    >
                      {f.name}
                    </h3>
                    <p className="text-sm font-body leading-relaxed mb-5" style={{ color: 'var(--text2)' }}>
                      {photo.note}
                    </p>
                    <div
                      className="flex items-center justify-between pt-4"
                      style={{ borderTop: '1px solid var(--border)' }}
                    >
                      <span className="font-mono font-bold text-lg tabular-nums" style={{ color: 'var(--text1)' }}>
                        ${f.price.toFixed(2)}
                      </span>
                      <Link to="/order" className="btn btn-primary btn-sm">
                        Add <i className="ph ph-arrow-right" aria-hidden />
                      </Link>
                    </div>
                  </div>
                </motion.article>
              )
            })}
          </div>
        )}
      </section>

      {/* ─── SIZES ───────────────────────── */}
      <section className="mb-24">
        <SectionHeading kicker="02 · Sizes" title="Three portions, zero judgment" />

        {ls ? (
          <div className="h-56 rounded-[20px] shimmer" />
        ) : (
          <div
            className="rounded-[20px] p-10 lg:p-12"
            style={{ background: 'var(--surface1)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-1)' }}
          >
            <div className="flex items-end justify-around flex-wrap gap-10">
              {sizes.map((s, i) => {
                const diameter = 72 + i * 30
                return (
                  <motion.div
                    key={s.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.08, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col items-center text-center"
                  >
                    <div
                      className="rounded-full mb-4"
                      style={{
                        width: diameter,
                        height: diameter,
                        background: 'radial-gradient(circle at 35% 30%, #FFD4DF 0%, var(--accent) 75%)',
                        boxShadow: '0 16px 32px -12px rgba(255,107,138,0.35)',
                        border: '1px solid var(--accent)',
                      }}
                    />
                    <div
                      className="font-display font-semibold text-xl mb-1"
                      style={{ color: 'var(--text1)', letterSpacing: '-0.005em' }}
                    >
                      {s.name}
                    </div>
                    <div className="font-mono text-xs tabular-nums" style={{ color: 'var(--text3)' }}>
                      ×{s.priceMultiplier.toFixed(2)}
                    </div>
                    <div className="text-xs font-body mt-1.5" style={{ color: 'var(--text2)' }}>
                      {SIZE_COPY[s.name] ?? ''}
                    </div>
                  </motion.div>
                )
              })}
            </div>
          </div>
        )}
      </section>

      {/* ─── TOPPINGS ───────────────────────── */}
      <section>
        <SectionHeading kicker="03 · Toppings" title="The add-on shelf" />

        {lt ? (
          <div className="h-56 rounded-[20px] shimmer" />
        ) : (
          <div
            className="rounded-[20px] p-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3"
            style={{ background: 'var(--surface1)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-1)' }}
          >
            {toppings.map((t, i) => {
              const icon = TOPPING_ICONS[t.name] ?? 'ph-sparkle'
              return (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04, duration: 0.3 }}
                  whileHover={{ y: -2 }}
                  className="flex items-center gap-3 p-4 rounded-[12px]"
                  style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}
                >
                  <span
                    className="w-11 h-11 rounded-[10px] flex items-center justify-center shrink-0"
                    style={{ background: 'var(--accent-subtle)', color: 'var(--accent)' }}
                    aria-hidden
                  >
                    <i className={`ph ${icon}`} style={{ fontSize: 22 }} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-body font-medium text-sm truncate" style={{ color: 'var(--text1)' }}>
                      {t.name}
                    </div>
                    <div className="font-mono text-xs tabular-nums" style={{ color: 'var(--text3)' }}>
                      +${t.price.toFixed(2)}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}

function SectionHeading({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="mb-8">
      <div
        className="font-mono text-xs uppercase tracking-[0.2em] mb-2"
        style={{ color: 'var(--accent)' }}
      >
        {kicker}
      </div>
      <h2
        className="font-display font-semibold"
        style={{
          fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)',
          letterSpacing: '-0.01em',
          color: 'var(--text1)',
        }}
      >
        {title}
      </h2>
    </div>
  )
}
