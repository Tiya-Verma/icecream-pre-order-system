import { useMemo } from 'react'
import { AnimatePresence } from 'framer-motion'
import { useOrders, useQueueStatus, useCompleteOrder, useCancelOrder } from '../hooks/useOrders'
import { useOrderQueue } from '../hooks/useOrderQueue'
import OrderCard from '../components/OrderCard'
import QueueStatsBar from '../components/QueueStatsBar'

/**
 * Real-time queue dashboard. Left column: orders in the kitchen. Right column:
 * ready for pickup. WebSocket updates stream in via useOrderQueue.
 *
 * Per Scoops design: 20px card rows, warm surface tints, subtle shadows.
 */
export default function QueueDashboard() {
  const { data: pendingData = [] } = useOrders(false)
  const { data: completedData = [] } = useOrders(true)
  const { data: queueStatus } = useQueueStatus()

  const allOrders = useMemo(() => [...pendingData, ...completedData], [pendingData, completedData])
  const liveOrders = useOrderQueue(allOrders)
  const pendingOrders = liveOrders.filter(o => !o.completed)
  const completedOrders = liveOrders
    .filter(o => o.completed)
    .sort((a, b) => b.id - a.id)
    .slice(0, 12)

  const completeOrder = useCompleteOrder()
  const cancelOrder = useCancelOrder()

  return (
    <div>
      <header className="mb-8">
        <div className="flex items-baseline justify-between flex-wrap gap-4 mb-3">
          <div>
            <div
              className="text-[11px] font-body font-medium uppercase tracking-[0.12em] mb-2"
              style={{ color: 'var(--accent)' }}
            >
              <span className="inline-block w-6 h-px mr-2 align-middle" style={{ background: 'var(--accent)' }} />
              Live queue
            </div>
            <h1
              className="font-display font-semibold leading-[1]"
              style={{
                fontSize: 'clamp(2.25rem, 5vw, 3.5rem)',
                letterSpacing: '-0.01em',
                color: 'var(--text1)',
              }}
            >
              The line
            </h1>
          </div>
          <span className="tag tag-success">
            <span
              className="w-1.5 h-1.5 rounded-full pulse-ring"
              style={{ background: 'var(--success)' }}
            />
            Live · WebSocket
          </span>
        </div>
        <p className="font-body text-base max-w-xl" style={{ color: 'var(--text2)' }}>
          Every order shows up the moment it's placed. When a cone is ready, it moves to the right column automatically.
        </p>
      </header>

      {queueStatus && (
        <div className="mb-10">
          <QueueStatsBar status={queueStatus} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Column
          title="In the kitchen"
          count={pendingOrders.length}
          accent="var(--accent)"
          accentBg="var(--accent-subtle)"
          icon="ph-timer"
          empty={
            <EmptyState
              icon="ph-moon-stars"
              title="The kitchen is napping"
              body="No orders yet. The first cone of the day is on its way."
            />
          }
        >
          <AnimatePresence mode="popLayout">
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
        </Column>

        <Column
          title="Ready for pickup"
          count={completedOrders.length}
          accent="var(--success)"
          accentBg="var(--success-bg)"
          icon="ph-check-circle"
          empty={
            <EmptyState
              icon="ph-receipt"
              title="No finished orders yet"
              body="As soon as the first cone is done, it'll pop up here."
            />
          }
        >
          <AnimatePresence mode="popLayout">
            {completedOrders.map(order => (
              <OrderCard key={order.id} order={order} />
            ))}
          </AnimatePresence>
        </Column>
      </div>
    </div>
  )
}

function Column({
  title, count, accent, accentBg, icon, empty, children,
}: {
  title: string
  count: number
  accent: string
  accentBg: string
  icon: string
  empty: React.ReactNode
  children: React.ReactNode
}) {
  const isEmpty = count === 0
  return (
    <section
      className="rounded-[20px] p-5 min-h-[360px]"
      style={{
        background: 'var(--surface1)',
        border: '1px solid var(--border)',
        boxShadow: 'var(--shadow-1)',
      }}
    >
      <header className="flex items-center justify-between mb-5 px-1">
        <h2 className="font-display font-semibold text-lg flex items-center gap-2.5" style={{ color: 'var(--text1)' }}>
          <span
            className="w-8 h-8 rounded-[10px] flex items-center justify-center"
            style={{ background: accentBg, color: accent }}
            aria-hidden
          >
            <i className={`ph ${icon}`} style={{ fontSize: 16 }} />
          </span>
          {title}
        </h2>
        <span
          className="font-mono text-xs font-medium tabular-nums px-2.5 py-1 rounded-full"
          style={{ background: accentBg, color: accent }}
        >
          {count}
        </span>
      </header>
      <div className="space-y-2.5">
        {isEmpty ? empty : children}
      </div>
    </section>
  )
}

function EmptyState({ icon, title, body }: { icon: string; title: string; body: string }) {
  return (
    <div
      className="text-center py-12 px-6 rounded-[16px]"
      style={{ border: '1.5px dashed var(--border-visible)' }}
    >
      <span
        className="inline-flex items-center justify-center w-14 h-14 rounded-[14px] mb-4"
        style={{ background: 'var(--surface2)', color: 'var(--text3)' }}
        aria-hidden
      >
        <i className={`ph ${icon}`} style={{ fontSize: 28 }} />
      </span>
      <h3
        className="font-display font-semibold text-lg mb-1"
        style={{ color: 'var(--text1)', letterSpacing: '-0.005em' }}
      >
        {title}
      </h3>
      <p className="text-sm font-body max-w-xs mx-auto" style={{ color: 'var(--text2)' }}>
        {body}
      </p>
    </div>
  )
}
