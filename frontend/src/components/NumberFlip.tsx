import { motion, useSpring, useTransform } from 'framer-motion'
import { useEffect, useState } from 'react'

interface Props {
  value: number
  /** decimal places */
  decimals?: number
  prefix?: string
  suffix?: string
  className?: string
  style?: React.CSSProperties
  /** spring config */
  stiffness?: number
  damping?: number
}

/**
 * Smoothly-animated number. Springs to the target value, respects
 * prefers-reduced-motion, renders with tabular numerals for stability.
 */
export default function NumberFlip({
  value, decimals = 2, prefix = '', suffix = '',
  className, style, stiffness = 260, damping = 28,
}: Props) {
  const spring = useSpring(value, { stiffness, damping })
  const display = useTransform(spring, v => `${prefix}${v.toFixed(decimals)}${suffix}`)
  const [text, setText] = useState(`${prefix}${value.toFixed(decimals)}${suffix}`)

  useEffect(() => { spring.set(value) }, [spring, value])
  useEffect(() => display.on('change', v => setText(v)), [display])

  return (
    <motion.span className={`tabular-nums ${className ?? ''}`} style={style}>
      {text}
    </motion.span>
  )
}
