import { AnimatePresence, motion } from 'framer-motion'
import type { Flavor, Size, Topping } from '../types'
import { getFlavorPhoto } from '../lib/flavorImages'
import NumberFlip from './NumberFlip'

interface Props {
  flavor: Flavor | null
  size: Size | null
  toppings: Topping[]
  customerName: string
  pickupTime: string
  totalPrice: number
}

/**
 * Sticky right-rail summary during the order flow. Real PNG preview at the
 * top (swaps when flavor changes), key-value rows underneath, bold mono total.
 *
 * Per Scoops: 20px radius, subtle shadow, JetBrains Mono prices, no glass.
 */
export default function OrderSummaryCard({
  flavor, size, toppings, customerName, pickupTime, totalPrice,
}: Props) {
  const photo = flavor ? getFlavorPhoto(flavor.name) : null

  return (
    <div
      className="sticky top-28 rounded-[20px] overflow-hidden"
      style={{
        background: 'var(--surface1)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-1)',
      }}
    >
      {/* photo slot — either real PNG or a tinted placeholder */}
      <div
        className="relative w-full aspect-[4/3] overflow-hidden"
        style={{ background: photo?.tint ?? 'var(--surface2)' }}
      >
        {photo ? (
          <motion.img
            key={flavor?.id}
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            src={photo.card}
            alt={photo.alt}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-center px-6">
            <i
              className="ph ph-ice-cream"
              style={{ fontSize: 48, color: 'var(--text3)', marginBottom: 12 }}
              aria-hidden
            />
            <div
              className="text-[10px] font-body font-medium uppercase tracking-[0.1em]"
              style={{ color: 'var(--text3)' }}
            >
              Pick a flavor
            </div>
            <div className="text-xs font-body italic mt-1" style={{ color: 'var(--text3)' }}>
              Your preview appears here
            </div>
          </div>
        )}

        {/* "Live preview" label */}
        <div
          className="absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full"
          style={{
            background: 'rgba(255, 248, 240, 0.88)',
            backdropFilter: 'blur(8px)',
            border: '1px solid var(--border)',
          }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ background: 'var(--success)' }}
          />
          <span
            className="text-[10px] font-body font-medium uppercase tracking-[0.08em]"
            style={{ color: 'var(--text1)' }}
          >
            Live preview
          </span>
        </div>
      </div>

      <div className="p-5 space-y-3">
        <SummaryRow label="Flavor" value={flavor?.name} />
        <SummaryRow
          label="Size"
          value={size?.name}
          hint={size ? `×${size.priceMultiplier.toFixed(2)}` : undefined}
        />
        <SummaryRow
          label="Toppings"
          value={toppings.length > 0 ? toppings.map(t => t.name).join(', ') : 'None'}
          muted={toppings.length === 0}
        />
        <AnimatePresence>
          {customerName && <SummaryRow key="name" label="For" value={customerName} />}
          {pickupTime && <SummaryRow key="time" label="Pickup" value={pickupTime} mono />}
        </AnimatePresence>
      </div>

      <div
        className="px-5 py-4 flex items-center justify-between hairline-top"
        style={{ background: 'var(--surface2)' }}
      >
        <span
          className="text-[10px] font-body font-medium uppercase tracking-[0.1em]"
          style={{ color: 'var(--text2)' }}
        >
          Total
        </span>
        <span
          className="font-mono font-bold text-2xl tabular-nums"
          style={{ color: 'var(--text1)' }}
        >
          <NumberFlip value={totalPrice} decimals={2} prefix="$" />
        </span>
      </div>
    </div>
  )
}

function SummaryRow({
  label, value, hint, mono, muted,
}: {
  label: string; value?: string; hint?: string; mono?: boolean; muted?: boolean
}) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -6 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 6 }}
      transition={{ duration: 0.2 }}
      className="flex items-start justify-between gap-3"
    >
      <span
        className="text-[10px] font-body font-medium uppercase tracking-[0.08em] pt-0.5 shrink-0"
        style={{ color: 'var(--text3)' }}
      >
        {label}
      </span>
      <span
        className={`text-sm font-body text-right leading-snug ${mono ? 'font-mono tabular-nums' : ''}`}
        style={{ color: value ? (muted ? 'var(--text3)' : 'var(--text1)') : 'var(--text3)' }}
      >
        {value ?? '—'}
        {hint && (
          <span className="ml-1.5 font-mono text-xs" style={{ color: 'var(--text3)' }}>
            {hint}
          </span>
        )}
      </span>
    </motion.div>
  )
}
