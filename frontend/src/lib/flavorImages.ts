/**
 * Real ice cream photography for the Scoops design system.
 *
 * Per the Scoops design spec: every image of ice cream in this app must be a
 * real product-quality photograph, never an illustration, SVG, or AI graphic.
 * These URLs point to Unsplash photos. They're suitable for development and
 * prototypes — for production, replace with commissioned photography of your
 * actual flavors (see `references/tokens.md` in the skill for sourcing notes).
 *
 * Query parameters: `?auto=format&fit=crop&w=800&q=85` — Unsplash CDN returns
 * WebP when the browser supports it, crops to a square, quality 85.
 */

const UNSPLASH = 'https://images.unsplash.com/photo-'
const CARD_PARAMS = '?auto=format&fit=crop&w=800&h=800&q=85'
const HERO_PARAMS = '?auto=format&fit=crop&w=1400&h=1200&q=88'
const THUMB_PARAMS = '?auto=format&fit=crop&w=200&h=200&q=80'

/**
 * Per-flavor photo library. Each entry holds three sizes for different slots:
 *   - `card`   600×600 crop — flavor grid, menu cards
 *   - `hero`   1400×1200   — detail splash, order summary preview
 *   - `thumb`  200×200     — small list thumbnails (queue rows)
 */
export interface FlavorPhoto {
  card: string
  hero: string
  thumb: string
  /** Descriptive alt text (aerial/3-quarter angle, etc.) */
  alt: string
  /** Dominant tint for card background tint (picked to complement the photo) */
  tint: string
  /** One-line chef's note — used as card microcopy */
  note: string
}

export const FLAVOR_PHOTOS: Record<string, FlavorPhoto> = {
  'Vanilla': {
    // White/cream-colored cone on a warm yellow backdrop — reads pure vanilla.
    card: `${UNSPLASH}1497034825429-c343d7c6a68f${CARD_PARAMS}`,
    hero: `${UNSPLASH}1497034825429-c343d7c6a68f${HERO_PARAMS}`,
    thumb: `${UNSPLASH}1497034825429-c343d7c6a68f${THUMB_PARAMS}`,
    alt: 'Vanilla ice cream in a waffle cone',
    tint: '#FFF7E8',
    note: 'Madagascar vanilla bean, slow-churned — the one everything else is measured against.',
  },
  'Chocolate': {
    card: `${UNSPLASH}1563805042-7684c019e1cb${CARD_PARAMS}`,
    hero: `${UNSPLASH}1563805042-7684c019e1cb${HERO_PARAMS}`,
    thumb: `${UNSPLASH}1563805042-7684c019e1cb${THUMB_PARAMS}`,
    alt: 'Rich chocolate sundae, close-up',
    tint: '#F0E4D8',
    note: 'Single-origin 70% cacao. Intensely chocolatey without being sweet.',
  },
  'Strawberry': {
    card: `${UNSPLASH}1488900128323-21503983a07e${CARD_PARAMS}`,
    hero: `${UNSPLASH}1488900128323-21503983a07e${HERO_PARAMS}`,
    thumb: `${UNSPLASH}1488900128323-21503983a07e${THUMB_PARAMS}`,
    alt: 'Strawberry ice cream bars with fresh berries',
    tint: '#FFE4EA',
    note: 'Pacific strawberries, hand-crushed into cream. Real fruit, nothing artificial.',
  },
  'Mint Chocolate Chip': {
    card: `${UNSPLASH}1501443762994-82bd5dace89a${CARD_PARAMS}`,
    hero: `${UNSPLASH}1501443762994-82bd5dace89a${HERO_PARAMS}`,
    thumb: `${UNSPLASH}1501443762994-82bd5dace89a${THUMB_PARAMS}`,
    alt: 'Mint chocolate chip ice cream with chocolate shards',
    tint: '#E4F5EC',
    note: 'Fresh mint leaf steeped cold, folded with bitter chocolate shards.',
  },
  'Cookie Dough': {
    card: `${UNSPLASH}1576506295286-5cda18df43e7${CARD_PARAMS}`,
    hero: `${UNSPLASH}1576506295286-5cda18df43e7${HERO_PARAMS}`,
    thumb: `${UNSPLASH}1576506295286-5cda18df43e7${THUMB_PARAMS}`,
    alt: 'Cookie dough ice cream with chunks of dough',
    tint: '#F5E8D3',
    note: 'Brown butter dough chunked by hand through a buttermilk base. The one you remember.',
  },
}

/** Fallback for an unrecognized flavor name (defensive default). */
export const FALLBACK_PHOTO: FlavorPhoto = {
  card: `${UNSPLASH}1488477181946-6428a0291777${CARD_PARAMS}`,
  hero: `${UNSPLASH}1488477181946-6428a0291777${HERO_PARAMS}`,
  thumb: `${UNSPLASH}1488477181946-6428a0291777${THUMB_PARAMS}`,
  alt: 'Ice cream',
  tint: '#FFF1F5',
  note: 'Small-batch, spun this morning.',
}

export function getFlavorPhoto(flavorName: string): FlavorPhoto {
  return FLAVOR_PHOTOS[flavorName] ?? FALLBACK_PHOTO
}

/** The homepage hero — a bold feature photograph, different from any flavor card. */
export const HERO_PHOTO = {
  src: `${UNSPLASH}1570197788417-0e82375c9371${HERO_PARAMS}`,
  alt: 'A stacked ice cream cone — the kind that makes you want to reserve one.',
}

/**
 * Tag labels shown above flavor names on cards.
 * Kept as a separate dictionary so it can rotate independently of photography.
 */
export const FLAVOR_TAGS: Record<string, string> = {
  'Vanilla': 'Classic',
  'Chocolate': 'Deep',
  'Strawberry': 'Summer',
  'Mint Chocolate Chip': 'Refreshing',
  'Cookie Dough': 'Nostalgic',
}

/** The 4 flavors Landing surfaces as "This week's specials". */
export const WEEKLY_FLAVORS = ['Cookie Dough', 'Mint Chocolate Chip', 'Strawberry', 'Chocolate']
/** Always-available classics (shown separately from weeklies). */
export const CLASSIC_FLAVORS = ['Vanilla']
