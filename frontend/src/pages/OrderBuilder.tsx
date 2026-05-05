import { useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useFlavors, useSizes, useToppings } from '../hooks/useMenu'
import { usePlaceOrder } from '../hooks/useOrders'
import { getFlavorPhoto } from '../lib/flavorImages'
import FlavorCard from '../components/FlavorCard'
import SizeSelector from '../components/SizeSelector'
import ToppingChip from '../components/ToppingChip'
import OrderSummaryCard from '../components/OrderSummaryCard'
import NumberFlip from '../components/NumberFlip'
import type { Flavor, Size, Topping } from '../types'

const STEPS = [
  { key: 'flavor',   label: 'Flavor',   tip: 'Pick one scoop — this week\'s lineup.' },
  { key: 'size',     label: 'Size',     tip: 'Three portions, same quality in each.' },
  { key: 'toppings', label: 'Toppings', tip: 'Add as many as you like — or skip it.' },
  { key: 'details',  label: 'Details',  tip: 'Tell us who you are and when to have it ready.' },
] as const

const CONFETTI_COLORS = ['#FF6B8A', '#FFB347', '#5CC8A8', '#FFF1F5', '#FFFDF9']

const nowTime = () => {
  const d = new Date()
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

/**
 * Order flow — 4-step pill stepper, right-rail summary, real PNG previews.
 * Per Scoops design: pill CTAs, 48px inputs with 6px radius, pink focus ring,
 * editorial serif headings + DM Sans body, JetBrains Mono prices.
 */
export default function OrderBuilder() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [flavor, setFlavor] = useState<Flavor | null>(null)
  const [size, setSize] = useState<Size | null>(null)
  const [toppings, setToppings] = useState<Topping[]>([])
  const [customerName, setCustomerName] = useState('')
  const [pickupTime, setPickupTime] = useState('')
  const [success, setSuccess] = useState<null | { orderId: number }>(null)

  const { data: flavors = [], isLoading: loadingFlavors } = useFlavors()
  const { data: sizes = [], isLoading: loadingSizes } = useSizes()
  const { data: allToppings = [], isLoading: loadingToppings } = useToppings()
  const placeOrder = usePlaceOrder()

  const totalPrice = useMemo(() => {
    if (!flavor || !size) return 0
    return (flavor.price + toppings.reduce((sum, t) => sum + t.price, 0)) * size.priceMultiplier
  }, [flavor, size, toppings])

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
    const order = await placeOrder.mutateAsync({
      customerName: customerName.trim(),
      flavorId: flavor.id,
      sizeId: size.id,
      toppingIds: toppings.map(t => t.id),
      pickupTime: pickupTime.trim(),
    })
    setSuccess({ orderId: order.id })
  }

  if (success) {
    return (
      <SuccessView
        orderId={success.orderId}
        customerName={customerName}
        flavor={flavor}
        pickupTime={pickupTime}
        onReset={() => {
          setSuccess(null); setStep(0); setFlavor(null)
          setSize(null); setToppings([]); setCustomerName(''); setPickupTime('')
        }}
        onViewQueue={() => navigate('/queue')}
      />
    )
  }

  return (
    <div className="relative">
      <header className="mb-8">
        <div
          className="text-[11px] font-body font-medium uppercase tracking-[0.12em] mb-3"
          style={{ color: 'var(--accent)' }}
        >
          <span className="inline-block w-6 h-px mr-2 align-middle" style={{ background: 'var(--accent)' }} />
          Pre-order · ~3 min
        </div>
        <h1
          className="font-display font-semibold leading-[1]"
          style={{
            fontSize: 'clamp(2.25rem, 5vw, 3.5rem)',
            letterSpacing: '-0.01em',
            color: 'var(--text1)',
          }}
        >
          Build your cone
        </h1>
        <p className="font-body text-base mt-3 max-w-xl" style={{ color: 'var(--text2)' }}>
          {STEPS[step].tip}
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10">
        <div className="min-w-0">
          <StepRail step={step} onJump={(i) => i < step && setStep(i)} />

          <AnimatePresence mode="wait">
            <motion.section
              key={STEPS[step].key}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="mt-10"
            >
              {step === 0 && (
                <StepPanel title="Pick a flavor" subtitle="Handmade this morning. Limited daily batches.">
                  {loadingFlavors
                    ? <GridSkeleton count={5} />
                    : (
                      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
                        {flavors.map(f => (
                          <FlavorCard
                            key={f.id}
                            flavor={f}
                            selected={flavor?.id === f.id}
                            onSelect={setFlavor}
                            compact
                          />
                        ))}
                      </div>
                    )
                  }
                </StepPanel>
              )}

              {step === 1 && (
                <StepPanel title="Choose a size" subtitle="Price scales — same quality in every portion.">
                  {loadingSizes
                    ? <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[0, 1, 2].map(i => <div key={i} className="h-72 rounded-[20px] shimmer" />)}
                      </div>
                    : <SizeSelector sizes={sizes} selected={size} flavor={flavor} onSelect={setSize} />
                  }
                </StepPanel>
              )}

              {step === 2 && (
                <StepPanel
                  title="Stack your toppings"
                  subtitle={toppings.length === 0 ? 'Pick any you like — or skip it.' : `${toppings.length} selected`}
                >
                  {loadingToppings
                    ? <div className="flex flex-wrap gap-2">
                        {Array.from({ length: 7 }).map((_, i) => (
                          <div key={i} className="h-10 w-32 rounded-full shimmer" />
                        ))}
                      </div>
                    : <div className="flex flex-wrap gap-2.5">
                        {allToppings.map(t => (
                          <ToppingChip
                            key={t.id}
                            topping={t}
                            selected={toppings.some(x => x.id === t.id)}
                            onToggle={toggleTopping}
                          />
                        ))}
                      </div>
                  }
                </StepPanel>
              )}

              {step === 3 && (
                <StepPanel title="Last step" subtitle="Tell us who you are and when to have it ready.">
                  <div
                    className="rounded-[20px] p-6 max-w-lg"
                    style={{ background: 'var(--surface1)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-1)' }}
                  >
                    <div className="space-y-5">
                      <label className="block">
                        <span className="field-label flex items-center gap-1.5">
                          <i className="ph ph-user" style={{ fontSize: 14 }} aria-hidden /> Your name
                        </span>
                        <input
                          className="field-input"
                          type="text"
                          value={customerName}
                          onChange={e => setCustomerName(e.target.value)}
                          placeholder="e.g. Ada Lovelace"
                          maxLength={40}
                          autoComplete="given-name"
                        />
                      </label>

                      <label className="block">
                        <span className="field-label flex items-center gap-1.5">
                          <i className="ph ph-clock" style={{ fontSize: 14 }} aria-hidden /> Pickup time
                        </span>
                        <input
                          className={`field-input font-mono ${pickupTime && pickupTime < nowTime() ? 'is-error' : ''}`}
                          type="time"
                          value={pickupTime}
                          min={nowTime()}
                          onChange={e => setPickupTime(e.target.value)}
                        />
                        {pickupTime && pickupTime < nowTime() && (
                          <span className="field-error-text flex items-center gap-1">
                            <i className="ph ph-warning-circle" style={{ fontSize: 12 }} aria-hidden />
                            Pickup time can't be in the past
                          </span>
                        )}
                      </label>

                      <div
                        className="pt-4 mt-5 flex items-center justify-between"
                        style={{ borderTop: '1px solid var(--border)' }}
                      >
                        <span
                          className="text-[10px] font-body font-medium uppercase tracking-[0.1em]"
                          style={{ color: 'var(--text3)' }}
                        >
                          Final total
                        </span>
                        <span
                          className="font-mono font-bold text-2xl tabular-nums"
                          style={{ color: 'var(--text1)' }}
                        >
                          <NumberFlip value={totalPrice} decimals={2} prefix="$" />
                        </span>
                      </div>
                    </div>
                  </div>
                </StepPanel>
              )}
            </motion.section>
          </AnimatePresence>

          <nav className="flex items-center justify-between mt-12">
            <button
              onClick={() => setStep(s => Math.max(0, s - 1))}
              disabled={step === 0}
              className="btn btn-ghost"
              aria-label="Previous step"
            >
              <i className="ph ph-arrow-left" aria-hidden /> Back
            </button>

            {step < STEPS.length - 1 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                disabled={!canAdvance()}
                className="btn btn-primary"
              >
                Continue <i className="ph ph-arrow-right" aria-hidden />
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!canAdvance() || placeOrder.isPending}
                className="btn btn-primary"
              >
                {placeOrder.isPending ? (
                  <>
                    <motion.i
                      className="ph ph-circle-notch"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      style={{ fontSize: 15 }}
                      aria-hidden
                    />
                    Placing…
                  </>
                ) : (
                  <>Place order <i className="ph ph-check" aria-hidden /></>
                )}
              </button>
            )}
          </nav>
        </div>

        <aside className="min-w-0">
          <OrderSummaryCard
            flavor={flavor}
            size={size}
            toppings={toppings}
            customerName={customerName}
            pickupTime={pickupTime}
            totalPrice={totalPrice}
          />
        </aside>
      </div>
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Pill stepper — horizontal, 4 nodes, tappable when reachable
   ────────────────────────────────────────────────────────────── */
function StepRail({ step, onJump }: { step: number; onJump: (i: number) => void }) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {STEPS.map((s, i) => {
        const active = i === step
        const done = i < step
        const clickable = done
        return (
          <div key={s.key} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => clickable && onJump(i)}
              disabled={!clickable}
              aria-current={active ? 'step' : undefined}
              aria-label={`${s.label} step${done ? ' (completed)' : ''}`}
              className={`flex items-center gap-2.5 ${clickable ? 'cursor-pointer' : ''}`}
              style={{ cursor: clickable ? 'pointer' : 'default' }}
            >
              <span
                className="w-7 h-7 rounded-full flex items-center justify-center font-body font-medium text-xs transition-all"
                style={{
                  background: done || active ? 'var(--accent)' : 'var(--surface1)',
                  color: done || active ? '#FFF' : 'var(--text3)',
                  border: done || active ? 'none' : '1px solid var(--border-visible)',
                  boxShadow: active ? 'var(--shadow-1)' : 'none',
                  transitionTimingFunction: 'var(--ease-fast)',
                }}
              >
                {done ? <i className="ph ph-check" style={{ fontSize: 13 }} aria-hidden /> : i + 1}
              </span>
              <span
                className="text-[11px] font-body font-medium uppercase tracking-[0.08em] hidden sm:inline"
                style={{ color: active ? 'var(--text1)' : done ? 'var(--text2)' : 'var(--text3)' }}
              >
                {s.label}
              </span>
            </button>
            {i < STEPS.length - 1 && (
              <span
                className="inline-block w-4 sm:w-8 h-0.5 rounded-full"
                style={{ background: done ? 'var(--accent)' : 'var(--border)' }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Step panel — title + subtitle + body
   ────────────────────────────────────────────────────────────── */
function StepPanel({
  title, subtitle, children,
}: { title: string; subtitle: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-6">
        <h2
          className="font-display font-semibold"
          style={{
            fontSize: 'clamp(1.5rem, 3vw, 2rem)',
            letterSpacing: '-0.01em',
            color: 'var(--text1)',
          }}
        >
          {title}
        </h2>
        <p className="text-sm font-body mt-1.5" style={{ color: 'var(--text2)' }}>
          {subtitle}
        </p>
      </div>
      {children}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Grid skeleton for the flavor picker
   ────────────────────────────────────────────────────────────── */
function GridSkeleton({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-64 rounded-[20px] shimmer" />
      ))}
    </div>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Success view — confirmation screen with real photo + confetti
   ────────────────────────────────────────────────────────────── */
function SuccessView({
  orderId, customerName, flavor, pickupTime, onReset, onViewQueue,
}: {
  orderId: number
  customerName: string
  flavor: Flavor | null
  pickupTime: string
  onReset: () => void
  onViewQueue: () => void
}) {
  const photo = flavor ? getFlavorPhoto(flavor.name) : null

  return (
    <>
      <ConfettiBurst colors={CONFETTI_COLORS} />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative flex flex-col items-center text-center max-w-xl mx-auto py-12"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22, delay: 0.1 }}
          className="mb-8 relative"
          style={{ width: 240, height: 240 }}
        >
          {photo && (
            <div
              className="w-full h-full rounded-[32px] overflow-hidden"
              style={{ background: photo.tint, boxShadow: 'var(--shadow-3)' }}
            >
              <img
                key={photo.card}
                src={photo.card}
                alt={photo.alt}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <span
            className="absolute -bottom-3 -right-3 w-14 h-14 rounded-full flex items-center justify-center"
            style={{ background: 'var(--success)', color: '#FFF', boxShadow: 'var(--shadow-2)' }}
            aria-hidden
          >
            <i className="ph ph-check" style={{ fontSize: 28 }} />
          </span>
        </motion.div>

        <span className="tag tag-success mb-4">
          <i className="ph ph-check-circle" style={{ fontSize: 12 }} aria-hidden /> Order confirmed
        </span>

        <h1
          className="font-display font-semibold leading-[1.05] mb-2 balance"
          style={{
            fontSize: 'clamp(2rem, 5vw, 3rem)',
            letterSpacing: '-0.01em',
            color: 'var(--text1)',
          }}
        >
          You're all set, {customerName || 'friend'}.
        </h1>
        <p className="text-lg font-body max-w-md mb-2" style={{ color: 'var(--text2)' }}>
          We're starting your cone now. See you at{' '}
          <span className="font-mono font-bold tabular-nums" style={{ color: 'var(--accent)' }}>
            {pickupTime}
          </span>.
        </p>
        <p
          className="font-mono text-sm tabular-nums mb-8"
          style={{ color: 'var(--text3)' }}
        >
          Order #{String(orderId).padStart(4, '0')}
        </p>
        <div className="flex gap-3 flex-wrap justify-center">
          <button onClick={onViewQueue} className="btn btn-primary">
            Watch the queue <i className="ph ph-arrow-right" aria-hidden />
          </button>
          <button onClick={onReset} className="btn btn-secondary">
            Order another
          </button>
        </div>
      </motion.div>
    </>
  )
}

/* ─────────────────────────────────────────────────────────────────
   Confetti burst — pink + peach + mint particles (brand palette)
   ────────────────────────────────────────────────────────────── */
function ConfettiBurst({ colors }: { colors: string[] }) {
  const pieces = useMemo(() => Array.from({ length: 80 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    cx: (Math.random() - 0.5) * 200,
    cr: (Math.random() - 0.5) * 1440,
    delay: Math.random() * 0.9,
    duration: 2.4 + Math.random() * 2.2,
    color: colors[i % colors.length],
    size: 5 + Math.random() * 10,
    isCircle: i % 4 === 0,
    rotation: Math.random() * 360,
  })), [colors])

  return (
    <div aria-hidden className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 9999 }}>
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: `${p.x}%`,
            backgroundColor: p.color,
            width: `${p.size}px`,
            height: `${p.size * (p.isCircle ? 1 : 0.4)}px`,
            borderRadius: p.isCircle ? '50%' : '2px',
            animationDelay: `${p.delay}s`,
            animationDuration: `${p.duration}s`,
            transform: `rotate(${p.rotation}deg)`,
            ['--cx' as string]: `${p.cx}px`,
            ['--cr' as string]: `${p.cr}deg`,
          } as React.CSSProperties}
        />
      ))}
    </div>
  )
}
