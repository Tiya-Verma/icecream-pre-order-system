import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useFlavors, useToppings } from '../hooks/useMenu'
import {
  getFlavorPhoto,
  HERO_PHOTO,
  WEEKLY_FLAVORS,
  CLASSIC_FLAVORS,
  FLAVOR_TAGS,
} from '../lib/flavorImages'
import type { Flavor } from '../types'

/**
 * Landing page — Crumbl-style editorial. Real PNG photography throughout.
 *
 *  ┌─────────────────────────────────────────┐
 *  │  Eyebrow / H1 / lead / CTAs  │  HERO PNG │
 *  ├─────────────────────────────────────────┤
 *  │  "This week's flavors" — 2×2 photo grid │
 *  ├─────────────────────────────────────────┤
 *  │  "Always available" — classic + BYO    │
 *  ├─────────────────────────────────────────┤
 *  │  Toppings shelf                         │
 *  ├─────────────────────────────────────────┤
 *  │  Full-bleed pink CTA banner             │
 *  └─────────────────────────────────────────┘
 */
function formatWeekOf(d = new Date()) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  const end = new Date(d.getTime() + 6 * 86400_000)
  return `${months[d.getMonth()]} ${d.getDate()} – ${months[end.getMonth()]} ${end.getDate()}`
}

export default function Landing() {
  const { data: flavors = [] } = useFlavors()
  const { data: toppings = [] } = useToppings()
  const weeklyFlavors = flavors.filter(f => WEEKLY_FLAVORS.includes(f.name))
  const classicFlavors = flavors.filter(f => CLASSIC_FLAVORS.includes(f.name))
  const weekOf = formatWeekOf()

  return (
    <div className="relative">

      {/* ============ HERO ============ */}
      <section className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-16 items-center pt-6 pb-16 lg:pb-24">
        <div>
          <div
            className="inline-flex items-center gap-2 text-[11px] font-body font-medium uppercase tracking-[0.12em] mb-5"
            style={{ color: 'var(--accent)' }}
          >
            <span className="w-6 h-px" style={{ background: 'var(--accent)' }} />
            Week of {weekOf}
          </div>

          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-bold leading-[0.98] balance"
            style={{
              fontSize: 'clamp(2.75rem, 6.5vw, 5rem)',
              letterSpacing: '-0.015em',
              color: 'var(--text1)',
            }}
          >
            The ice cream<br />
            you wait for,<br />
            <span
              style={{
                fontStyle: 'italic',
                fontWeight: 600,
                color: 'var(--accent)',
              }}
            >
              ready when you are.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="font-body text-lg leading-relaxed max-w-lg mt-6"
            style={{ color: 'var(--text2)' }}
          >
            Pre-order this week's limited-run flavors, pick a pickup time, skip the line. Real scoops, real photography, no filler.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="mt-8 flex items-center gap-3 flex-wrap"
          >
            <Link to="/order" className="btn btn-primary">
              Start an order <i className="ph ph-arrow-right" aria-hidden />
            </Link>
            <Link to="/menu" className="btn btn-secondary">
              See the menu
            </Link>
          </motion.div>

          <div className="flex items-center gap-6 mt-10 flex-wrap">
            <Stat n="5" label="Flavors this week" />
            <Stat n="48h" label="Churn to pickup" />
            <Stat n="4.9★" label="From 3,200+ reviews" />
          </div>
        </div>

        {/* Hero photo — full-bleed ice cream cover */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative aspect-[4/5] rounded-[32px] overflow-hidden"
          style={{
            background: '#FFE4EA',
            boxShadow: 'var(--shadow-2)',
          }}
        >
          <img
            src={HERO_PHOTO.src}
            alt={HERO_PHOTO.alt}
            className="w-full h-full object-cover"
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
          />
          {/* floating tag — "This week" */}
          <div
            className="absolute top-5 left-5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{
              background: 'rgba(255,248,240,0.92)',
              backdropFilter: 'blur(8px)',
              border: '1px solid var(--border)',
            }}
          >
            <i className="ph ph-star-four" style={{ color: 'var(--accent)', fontSize: 12 }} aria-hidden />
            <span className="text-[11px] font-body font-medium uppercase tracking-[0.08em]" style={{ color: 'var(--text1)' }}>
              New flavor drops Monday
            </span>
          </div>
          {/* floating tag — price */}
          <div
            className="absolute bottom-5 right-5 inline-flex items-center gap-2 px-3 py-1.5 rounded-full"
            style={{
              background: 'var(--surface1)',
              boxShadow: 'var(--shadow-2)',
            }}
          >
            <span className="font-mono font-bold text-base tabular-nums" style={{ color: 'var(--text1)' }}>
              from $3.50
            </span>
          </div>
        </motion.div>
      </section>

      {/* ============ THIS WEEK'S SCOOPS ============ */}
      <section className="py-12">
        <SectionHeader
          kicker="This week only"
          title="Five small-batch flavors"
          body="New drops every Monday. When they're gone, they're gone — back on rotation but not this week."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-6">
          {weeklyFlavors.map((f, i) => (
            <FlavorGalleryCard key={f.id} flavor={f} weekly index={i} />
          ))}
        </div>
      </section>

      {/* ============ ALWAYS AVAILABLE ============ */}
      <section className="py-12">
        <SectionHeader
          kicker="Always available"
          title="The classics"
          body="The constants. Spun every morning, waiting on the counter whenever you stop by."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 lg:gap-6">
          {classicFlavors.map((f, i) => (
            <FlavorGalleryCard key={f.id} flavor={f} index={i} />
          ))}
          <BuildYourOwnCard />
        </div>
      </section>

      {/* ============ TOPPINGS SHELF ============ */}
      <section className="py-12">
        <SectionHeader
          kicker="The extras"
          title="Stack anything you like"
          body="Seven house-made toppings, mix and match without limits."
        />
        <div
          className="rounded-[32px] p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
          style={{ background: 'var(--surface1)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-1)' }}
        >
          {toppings.map(t => (
            <ToppingTile key={t.id} name={t.name} price={t.price} />
          ))}
        </div>
      </section>

      {/* ============ CLOSING CTA BANNER ============ */}
      <section className="py-16">
        <div
          className="relative rounded-[32px] overflow-hidden p-10 lg:p-16 text-center"
          style={{ background: 'var(--accent)', color: '#FFF' }}
        >
          <div className="relative max-w-2xl mx-auto">
            <div className="text-[11px] font-body font-medium uppercase tracking-[0.12em] mb-4 opacity-80">
              Pre-order · skip the line
            </div>
            <h2
              className="font-display font-bold text-4xl lg:text-6xl leading-[1] mb-5 balance"
              style={{ letterSpacing: '-0.015em' }}
            >
              Your cone is waiting.
            </h2>
            <p className="text-lg opacity-85 mb-8 max-w-md mx-auto">
              Lock it in now — we'll start the moment you're close.
            </p>
            <Link
              to="/order"
              className="btn"
              style={{ background: 'var(--surface1)', color: 'var(--text1)' }}
            >
              Start your order <i className="ph ph-arrow-right" aria-hidden />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Section header — eyebrow + serif title + body copy
   ────────────────────────────────────────────────────────────── */
function SectionHeader({
  kicker, title, body,
}: { kicker: string; title: string; body: string }) {
  return (
    <header className="mb-8 max-w-2xl">
      <div
        className="text-[11px] font-body font-medium uppercase tracking-[0.12em] mb-3"
        style={{ color: 'var(--accent)' }}
      >
        {kicker}
      </div>
      <h2
        className="font-display font-semibold leading-[1.05]"
        style={{
          fontSize: 'clamp(2rem, 4vw, 2.75rem)',
          letterSpacing: '-0.01em',
          color: 'var(--text1)',
        }}
      >
        {title}
      </h2>
      <p className="text-base font-body mt-3" style={{ color: 'var(--text2)' }}>
        {body}
      </p>
    </header>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Flavor gallery card — large editorial card with real PNG hero
   ────────────────────────────────────────────────────────────── */
function FlavorGalleryCard({
  flavor, weekly, index,
}: { flavor: Flavor; weekly?: boolean; index: number }) {
  const photo = getFlavorPhoto(flavor.name)
  const tag = FLAVOR_TAGS[flavor.name] ?? 'Signature'

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className="relative rounded-[24px] overflow-hidden group"
      style={{
        background: 'var(--surface1)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-1)',
      }}
    >
      <div className="relative aspect-[16/10] overflow-hidden" style={{ background: photo.tint }}>
        <img
          src={photo.card}
          alt={photo.alt}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500"
          style={{ transitionTimingFunction: 'var(--ease-fast)' }}
        />
        <div
          className="absolute inset-0 transition-opacity opacity-0 group-hover:opacity-100 pointer-events-none"
          style={{ background: 'linear-gradient(180deg, transparent 60%, rgba(0,0,0,0.15))' }}
        />
        {weekly && (
          <span
            className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full"
            style={{
              background: 'rgba(255,248,240,0.92)',
              backdropFilter: 'blur(8px)',
              border: '1px solid var(--border)',
            }}
          >
            <i className="ph ph-sparkle" style={{ color: 'var(--accent)', fontSize: 12 }} aria-hidden />
            <span className="text-[10px] font-body font-medium uppercase tracking-[0.08em]" style={{ color: 'var(--text1)' }}>
              This week only
            </span>
          </span>
        )}
      </div>

      <div className="p-6 lg:p-7">
        <div
          className="text-[11px] font-body font-medium uppercase tracking-[0.1em] mb-2"
          style={{ color: 'var(--accent)' }}
        >
          {tag}
        </div>
        <h3
          className="font-display font-semibold text-2xl lg:text-[1.75rem] leading-tight mb-2"
          style={{ color: 'var(--text1)', letterSpacing: '-0.005em' }}
        >
          {flavor.name}
        </h3>
        <p className="text-sm font-body leading-relaxed mb-5 max-w-md" style={{ color: 'var(--text2)' }}>
          {photo.note}
        </p>
        <div className="flex items-center justify-between">
          <span className="font-mono font-bold text-xl tabular-nums" style={{ color: 'var(--text1)' }}>
            ${flavor.price.toFixed(2)}
          </span>
          <Link to="/order" className="btn btn-primary btn-sm">
            Add to order <i className="ph ph-arrow-right" aria-hidden />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Build-your-own card — sits beside the classic in "Always available"
   ────────────────────────────────────────────────────────────── */
function BuildYourOwnCard() {
  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className="relative rounded-[24px] overflow-hidden group flex flex-col justify-between"
      style={{
        background: 'var(--text1)',
        color: 'var(--surface1)',
        border: '1px solid var(--text1)',
        boxShadow: 'var(--shadow-2)',
      }}
    >
      <div className="p-6 lg:p-7">
        <div
          className="text-[11px] font-body font-medium uppercase tracking-[0.1em] mb-2"
          style={{ color: 'var(--peach)' }}
        >
          Make it yours
        </div>
        <h3
          className="font-display font-semibold text-2xl lg:text-[1.75rem] leading-tight mb-3"
          style={{ letterSpacing: '-0.005em' }}
        >
          Build your own cone
        </h3>
        <p className="text-sm font-body leading-relaxed opacity-75 mb-4">
          Any flavor, any size, stack on as many toppings as you want. Your cone, your call.
        </p>
        <ul className="space-y-2 mb-6 text-sm font-body">
          <li className="flex items-center gap-2 opacity-85">
            <i className="ph ph-check" style={{ color: 'var(--peach)', fontSize: 16 }} aria-hidden />
            5 flavors to pick from
          </li>
          <li className="flex items-center gap-2 opacity-85">
            <i className="ph ph-check" style={{ color: 'var(--peach)', fontSize: 16 }} aria-hidden />
            7 house-made toppings
          </li>
          <li className="flex items-center gap-2 opacity-85">
            <i className="ph ph-check" style={{ color: 'var(--peach)', fontSize: 16 }} aria-hidden />
            Ready 5 minutes after you order
          </li>
        </ul>
      </div>

      <div
        className="px-6 lg:px-7 py-5 flex items-center justify-between"
        style={{ borderTop: '1px solid rgba(255,255,255,0.1)' }}
      >
        <span className="font-mono text-sm opacity-85 tabular-nums">from $3.50</span>
        <Link
          to="/order"
          className="btn btn-sm"
          style={{ background: 'var(--surface1)', color: 'var(--text1)' }}
        >
          Start building <i className="ph ph-arrow-right" aria-hidden />
        </Link>
      </div>
    </motion.article>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Topping tile
   ────────────────────────────────────────────────────────────── */
function ToppingTile({ name, price }: { name: string; price: number }) {
  const ICONS: Record<string, string> = {
    'Sprinkles': 'ph-confetti',
    'Nuts': 'ph-circle-half-tilt',
    'Marshmallow': 'ph-cloud',
    'Chocolate Chips': 'ph-cookie',
    'Caramel Drizzle': 'ph-drop',
    'Berries': 'ph-heart',
    'Waffle Pieces': 'ph-grid-four',
  }
  const icon = ICONS[name] ?? 'ph-sparkle'
  return (
    <div
      className="flex items-center gap-3 p-3 rounded-[12px]"
      style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}
    >
      <span
        className="w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0"
        style={{ background: 'var(--accent-subtle)', color: 'var(--accent)' }}
        aria-hidden
      >
        <i className={`ph ${icon}`} style={{ fontSize: 20 }} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-body font-medium text-sm truncate" style={{ color: 'var(--text1)' }}>
          {name}
        </div>
        <div className="font-mono text-xs tabular-nums" style={{ color: 'var(--text3)' }}>
          +${price.toFixed(2)}
        </div>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Stat tile — hero proof row
   ────────────────────────────────────────────────────────────── */
function Stat({ n, label }: { n: string; label: string }) {
  return (
    <div>
      <div
        className="font-display font-bold text-2xl leading-none tabular-nums"
        style={{ color: 'var(--text1)', letterSpacing: '-0.01em' }}
      >
        {n}
      </div>
      <div
        className="text-[10px] font-body font-medium uppercase tracking-[0.08em] mt-1"
        style={{ color: 'var(--text3)' }}
      >
        {label}
      </div>
    </div>
  )
}
