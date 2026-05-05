import { NavLink, Link, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'

/**
 * Floating blurred nav bar — Scoops design system.
 * Cream-tinted glass at 85% opacity, pill CTA in pink, Playfair italic
 * wordmark. Sits 16px from the top so it feels like it's hovering.
 */
const LINKS = [
  { to: '/menu',  label: 'Menu' },
  { to: '/queue', label: 'Queue' },
] as const

export default function Navigation() {
  const [scrolled, setScrolled] = useState(false)
  const location = useLocation()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // On the order page, the primary CTA is redundant — hide it.
  const hideOrderCta = location.pathname === '/order'

  return (
    <nav className="fixed top-4 left-0 right-0 z-40 px-4">
      <div
        className="max-w-6xl mx-auto flex items-center justify-between gap-3 rounded-full pl-6 pr-2 py-2 transition-all"
        style={{
          background: 'rgba(255, 248, 240, 0.85)',
          backdropFilter: 'saturate(180%) blur(14px)',
          WebkitBackdropFilter: 'saturate(180%) blur(14px)',
          border: '1px solid var(--border)',
          boxShadow: scrolled ? 'var(--shadow-2)' : 'var(--shadow-1)',
        }}
      >
        <Link
          to="/"
          className="flex items-center gap-2 shrink-0"
          aria-label="Scoops — home"
        >
          <i className="ph ph-ice-cream" style={{ color: 'var(--accent)', fontSize: 22 }} aria-hidden />
          <span
            style={{
              fontFamily: 'var(--font-display)',
              fontStyle: 'italic',
              fontSize: 22,
              fontWeight: 600,
              lineHeight: 1,
              color: 'var(--text1)',
            }}
          >
            Scoops
          </span>
        </Link>

        <div className="hidden sm:flex items-center gap-1">
          {LINKS.map(l => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                `px-4 py-2 rounded-full font-body text-sm font-medium transition-colors ${
                  isActive ? 'bg-[var(--accent-subtle)] text-[var(--accent)]' : 'text-[var(--text2)] hover:text-[var(--text1)] hover:bg-[var(--surface2)]'
                }`
              }
            >
              {l.label}
            </NavLink>
          ))}
        </div>

        {!hideOrderCta ? (
          <Link to="/order" className="btn btn-primary btn-sm">
            Order Now <i className="ph ph-arrow-right" aria-hidden />
          </Link>
        ) : (
          <Link to="/menu" className="btn btn-ghost btn-sm">
            <i className="ph ph-book-open" aria-hidden /> <span className="hidden sm:inline">Menu</span>
          </Link>
        )}
      </div>
    </nav>
  )
}
