import { Link } from 'react-router-dom'

const SECTIONS = [
  {
    title: 'Shop',
    links: [
      { label: 'Menu', to: '/menu' },
      { label: 'Order now', to: '/order' },
      { label: 'Queue status', to: '/queue' },
      { label: 'Gift cards', to: '/menu' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Our story', to: '/menu' },
      { label: 'Locations', to: '/menu' },
      { label: 'Press', to: '/menu' },
      { label: 'Careers', to: '/menu' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help center', to: '/menu' },
      { label: 'Contact', to: '/menu' },
      { label: 'Accessibility', to: '/menu' },
      { label: 'FAQ', to: '/menu' },
    ],
  },
]

const SOCIAL: Array<{ label: string; href: string; icon: string }> = [
  { label: 'Instagram', href: '#', icon: 'ph-instagram-logo' },
  { label: 'TikTok', href: '#', icon: 'ph-tiktok-logo' },
  { label: 'X', href: '#', icon: 'ph-x-logo' },
  { label: 'YouTube', href: '#', icon: 'ph-youtube-logo' },
]

/**
 * Editorial footer — warm cream surface tint, Playfair italic wordmark,
 * newsletter pill input, legal row at the bottom.
 */
export default function Footer() {
  return (
    <footer
      className="relative z-10 mt-16"
      style={{
        background: 'var(--surface2)',
        borderTop: '1px solid var(--border)',
      }}
    >
      <div className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-12">
          {/* Brand column */}
          <div className="col-span-2">
            <Link to="/" className="inline-flex items-center gap-2 mb-4">
              <i className="ph ph-ice-cream" style={{ color: 'var(--accent)', fontSize: 24 }} aria-hidden />
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontStyle: 'italic',
                  fontWeight: 600,
                  fontSize: 24,
                  lineHeight: 1,
                  color: 'var(--text1)',
                }}
              >
                Scoops
              </span>
            </Link>
            <p
              className="font-body text-sm leading-relaxed max-w-xs mb-5"
              style={{ color: 'var(--text2)' }}
            >
              Small-batch ice cream, pre-ordered and ready when you are. Handmade daily.
            </p>

            {/* Newsletter */}
            <form
              className="flex gap-2 max-w-xs"
              onSubmit={(e) => e.preventDefault()}
              aria-label="Newsletter signup"
            >
              <label className="flex-1">
                <span className="sr-only">Email</span>
                <input
                  type="email"
                  placeholder="you@example.com"
                  required
                  className="field-input"
                  style={{ height: 40, fontSize: 14, borderRadius: 9999, padding: '0 16px' }}
                />
              </label>
              <button
                type="submit"
                className="btn btn-primary btn-sm"
                style={{ padding: '0 16px', height: 40 }}
                aria-label="Subscribe"
              >
                <i className="ph ph-arrow-right" aria-hidden />
              </button>
            </form>

            <div className="flex items-center gap-2 mt-6">
              {SOCIAL.map(s => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 rounded-full flex items-center justify-center transition-colors"
                  style={{
                    background: 'var(--surface1)',
                    border: '1px solid var(--border)',
                    color: 'var(--text2)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--accent)'
                    e.currentTarget.style.borderColor = 'var(--accent)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--text2)'
                    e.currentTarget.style.borderColor = 'var(--border)'
                  }}
                >
                  <i className={`ph ${s.icon}`} style={{ fontSize: 16 }} aria-hidden />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {SECTIONS.map(section => (
            <div key={section.title}>
              <h4
                className="text-[10px] font-body font-medium uppercase tracking-[0.1em] mb-4"
                style={{ color: 'var(--text3)' }}
              >
                {section.title}
              </h4>
              <ul className="space-y-2.5">
                {section.links.map(l => (
                  <li key={l.label}>
                    <Link
                      to={l.to}
                      className="font-body text-sm transition-colors"
                      style={{ color: 'var(--text2)' }}
                      onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text1)' }}
                      onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text2)' }}
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Legal row */}
        <div
          className="pt-6 flex flex-wrap items-center justify-between gap-3 text-xs font-body"
          style={{ borderTop: '1px solid var(--border)', color: 'var(--text3)' }}
        >
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="w-1.5 h-1.5 rounded-full pulse-ring"
                style={{ background: 'var(--success)' }}
              />
              Kitchen open
            </span>
            <span>© {new Date().getFullYear()} Scoops · Handmade daily</span>
          </div>
          <div className="flex items-center gap-5">
            <a href="#" className="transition-colors" style={{ color: 'var(--text3)' }}
               onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text1)' }}
               onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text3)' }}
            >Privacy</a>
            <a href="#" className="transition-colors" style={{ color: 'var(--text3)' }}
               onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--text1)' }}
               onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text3)' }}
            >Terms</a>
            <span className="font-mono">v2.0</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
