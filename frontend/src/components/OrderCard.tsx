import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import type { Order } from '../types'
import { getFlavorPhoto } from '../lib/flavorImages'

interface Props {
  order: Order
  onComplete?: (id: number) => void
  onCancel?: (id: number) => void
  isPending?: boolean
}

const parseTime = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

/** Minutes until pickup, polled every 30s. */
const useMinutesUntilPickup = (pickupTime: string) => {
  const [now, setNow] = useState(new Date())
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000)
    return () => window.clearInterval(id)
  }, [])
  const nowMin = now.getHours() * 60 + now.getMinutes()
  return Math.max(0, parseTime(pickupTime) - nowMin)
}

/**
 * Horizontal order row — 72px PNG thumbnail on the left, details in the
 * middle, status chip + actions on the right. Used in the queue dashboard
 * for both "In the kitchen" and "Ready for pickup" columns.
 */
export default function OrderCard({ order, onComplete, onCancel, isPending }: Props) {
  const photo = getFlavorPhoto(order.flavor.name)
  const minutesLeft = useMinutesUntilPickup(order.pickupTime)
  const isCompleted = order.completed

  const toppingsSummary = order.toppings.length === 0
    ? ''
    : order.toppings.length <= 2
      ? ` · ${order.toppings.map(t => t.name).join(', ')}`
      : ` · ${order.toppings.slice(0, 2).map(t => t.name).join(', ')} +${order.toppings.length - 2}`

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 10, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -24, scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      className="flex gap-4 p-4 rounded-[20px]"
      style={{
        background: 'var(--surface1)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-1)',
      }}
    >
      {/* thumbnail — real PNG */}
      <div
        className="w-[72px] h-[72px] rounded-[12px] overflow-hidden shrink-0"
        style={{ background: photo.tint }}
      >
        <img
          key={photo.thumb}
          src={photo.thumb}
          alt={photo.alt}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-0.5">
              <span
                className="font-mono text-[10px] tabular-nums shrink-0"
                style={{ color: 'var(--text3)' }}
              >
                #{String(order.id).padStart(4, '0')}
              </span>
              {isCompleted ? (
                <span className="tag tag-success" style={{ padding: '2px 8px', fontSize: 9 }}>
                  <i className="ph ph-check-circle" style={{ fontSize: 11 }} aria-hidden /> Ready
                </span>
              ) : (
                <span className="tag" style={{ padding: '2px 8px', fontSize: 9 }}>
                  <i className="ph ph-clock" style={{ fontSize: 11 }} aria-hidden />
                  {minutesLeft === 0 ? 'Now' : `${minutesLeft}m`}
                </span>
              )}
            </div>
            <h3
              className="font-display font-semibold text-base leading-tight truncate"
              style={{ color: 'var(--text1)' }}
            >
              {order.customerName}
            </h3>
            <div
              className="text-xs font-body truncate"
              style={{ color: 'var(--text2)' }}
            >
              {order.flavor.name} · {order.size.name}{toppingsSummary}
            </div>
          </div>
          <span
            className="font-mono font-bold text-sm tabular-nums shrink-0"
            style={{ color: 'var(--text1)' }}
          >
            ${order.totalPrice.toFixed(2)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 mt-2">
          <div
            className="flex items-center gap-1.5 text-[11px] font-body"
            style={{ color: 'var(--text3)' }}
          >
            <i className="ph ph-map-pin" style={{ fontSize: 12 }} aria-hidden />
            Pickup {order.pickupTime}
          </div>

          {!isCompleted && onComplete && onCancel && (
            <div className="flex gap-1">
              <button
                type="button"
                onClick={() => onCancel(order.id)}
                disabled={isPending}
                className="px-2.5 py-1.5 rounded-full text-xs font-body font-medium transition-colors disabled:opacity-40"
                style={{ color: 'var(--text3)' }}
                onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--error)'; e.currentTarget.style.background = 'var(--error-bg)' }}
                onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text3)'; e.currentTarget.style.background = 'transparent' }}
                aria-label="Cancel order"
              >
                <i className="ph ph-x" style={{ fontSize: 14 }} aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => onComplete(order.id)}
                disabled={isPending}
                className="btn btn-primary btn-sm"
                style={{ padding: '6px 14px', fontSize: 12 }}
              >
                <i className="ph ph-check" style={{ fontSize: 13 }} aria-hidden /> Done
              </button>
            </div>
          )}
        </div>
      </div>
    </motion.article>
  )
}
