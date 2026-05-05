import type { QueueStatus } from '../types'
import NumberFlip from './NumberFlip'

interface Props { status: QueueStatus }

/**
 * Three stat tiles shown above the queue columns. Simple 20px-radius cards,
 * subtle shadow, no glass. Big Playfair numbers, uppercase caption labels.
 */
export default function QueueStatsBar({ status }: Props) {
  const stats: Array<{ label: string; value: number; suffix?: string; icon: string; accent: string; bg: string }> = [
    {
      label: 'In queue',
      value: status.pendingCount,
      icon: 'ph-clock-countdown',
      accent: 'var(--accent)',
      bg: 'var(--accent-subtle)',
    },
    {
      label: 'Avg prep',
      value: status.nextOrderPrepTime,
      suffix: 'm',
      icon: 'ph-timer',
      accent: 'var(--peach)',
      bg: 'var(--peach-bg)',
    },
    {
      label: 'Done today',
      value: status.completedToday,
      icon: 'ph-check-circle',
      accent: 'var(--success)',
      bg: 'var(--success-bg)',
    },
  ]

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {stats.map(s => (
        <div
          key={s.label}
          className="flex items-center gap-4 rounded-[20px] p-4"
          style={{
            background: 'var(--surface1)',
            border: '1px solid var(--border)',
            boxShadow: 'var(--shadow-1)',
          }}
        >
          <span
            className="w-12 h-12 rounded-[12px] flex items-center justify-center shrink-0"
            style={{ background: s.bg, color: s.accent }}
            aria-hidden
          >
            <i className={`ph ${s.icon}`} style={{ fontSize: 22 }} />
          </span>
          <div className="min-w-0">
            <div
              className="font-display font-bold text-3xl leading-none tabular-nums"
              style={{ color: 'var(--text1)' }}
            >
              <NumberFlip value={s.value} decimals={0} suffix={s.suffix} />
            </div>
            <div
              className="text-[10px] font-body font-medium uppercase tracking-[0.1em] mt-1.5"
              style={{ color: 'var(--text3)' }}
            >
              {s.label}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
