import type { Connect, Plugin, ViteDevServer } from 'vite'
import { IncomingMessage, ServerResponse } from 'node:http'
import net from 'node:net'

/**
 * Vite dev plugin that probes the Spring Boot backend on startup. If the
 * backend is unreachable, registers middleware that serves in-memory mock
 * JSON for /api/* so UI work continues uninterrupted — with no proxy
 * ECONNREFUSED log spam. If the backend is reachable, the plugin is a
 * no-op and the normal proxy handles everything.
 */
export default function mockBackend(opts: { host: string; port: number }): Plugin {
  let active = false
  return {
    name: 'scoop-mock-backend',
    apply: 'serve',

    async configureServer(server: ViteDevServer) {
      active = !(await isPortOpen(opts.host, opts.port, 500))
      if (!active) return

      server.config.logger.info(
        `\n  [33m›[0m Spring Boot backend not detected on :${opts.port}. Serving mock API for /api/*\n`,
      )

      server.middlewares.use('/api', handler)
      // SockJS /ws/info requests: answer "no websocket available" so the
      // client's fallback transport gives up gracefully.
      server.middlewares.use('/ws', (req, res, next) => {
        if (req.url?.startsWith('/info')) {
          res.setHeader('Content-Type', 'application/json')
          res.setHeader('Access-Control-Allow-Origin', '*')
          res.end(JSON.stringify({ websocket: false, origins: ['*:*'], cookie_needed: false, entropy: 0 }))
          return
        }
        next()
      })
    },
  }
}

function isPortOpen(host: string, port: number, timeout = 500): Promise<boolean> {
  return new Promise(resolve => {
    const socket = new net.Socket()
    const done = (ok: boolean) => {
      socket.destroy()
      resolve(ok)
    }
    socket.setTimeout(timeout)
    socket.once('connect', () => done(true))
    socket.once('timeout', () => done(false))
    socket.once('error', () => done(false))
    socket.connect(port, host)
  })
}

/* ---------------- mock state ---------------- */

interface F { id: number; name: string; price: number; available: boolean }
interface S { id: number; name: string; priceMultiplier: number }
interface O { id: number; customerName: string; flavor: F; size: S; toppings: F[]; pickupTime: string; completed: boolean; estimatedPrepTime: number; totalPrice: number; placedAt: string }

const FLAVORS: F[] = [
  { id: 1, name: 'Vanilla',             price: 3.50, available: true },
  { id: 2, name: 'Chocolate',           price: 4.00, available: true },
  { id: 3, name: 'Strawberry',          price: 3.75, available: true },
  { id: 4, name: 'Mint Chocolate Chip', price: 4.25, available: true },
  { id: 5, name: 'Cookie Dough',        price: 4.50, available: true },
]
const TOPPINGS: F[] = [
  { id: 1, name: 'Sprinkles',        price: 0.50, available: true },
  { id: 2, name: 'Nuts',             price: 1.00, available: true },
  { id: 3, name: 'Marshmallow',      price: 1.00, available: true },
  { id: 4, name: 'Chocolate Chips',  price: 0.75, available: true },
  { id: 5, name: 'Caramel Drizzle',  price: 0.75, available: true },
  { id: 6, name: 'Berries',          price: 0.25, available: true },
  { id: 7, name: 'Waffle Pieces',    price: 0.50, available: true },
]
const SIZES: S[] = [
  { id: 1, name: 'Small',  priceMultiplier: 1.0 },
  { id: 2, name: 'Medium', priceMultiplier: 1.25 },
  { id: 3, name: 'Large',  priceMultiplier: 1.5 },
]

const nextPickup = (mins: number) => {
  const d = new Date(Date.now() + mins * 60_000)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const makeOrder = (id: number, name: string, fId: number, sId: number, tIds: number[], pickup: string, done: boolean): O => {
  const flavor = FLAVORS.find(x => x.id === fId)!
  const size = SIZES.find(x => x.id === sId)!
  const toppings = TOPPINGS.filter(x => tIds.includes(x.id))
  const total = (flavor.price + toppings.reduce((s, x) => s + x.price, 0)) * size.priceMultiplier
  return {
    id, customerName: name, flavor, size, toppings,
    pickupTime: pickup, completed: done,
    estimatedPrepTime: 3 + toppings.length,
    totalPrice: total,
    placedAt: new Date().toISOString(),
  }
}

const state: { orders: O[]; nextId: number } = {
  orders: [
    makeOrder(1024, 'Maya',   4, 2, [4],         nextPickup(5),   false),
    makeOrder(1025, 'Devon',  3, 1, [6, 7],      nextPickup(8),   false),
    makeOrder(1026, 'Priya',  5, 3, [1, 4, 5],   nextPickup(12),  false),
    makeOrder(1020, 'Rafael', 1, 1, [1],         nextPickup(-6),  true),
    makeOrder(1021, 'Noah',   2, 2, [4, 5],      nextPickup(-12), true),
  ],
  nextId: 1027,
}

const json = (res: ServerResponse, data: unknown, status = 200) => {
  res.setHeader('Content-Type', 'application/json')
  res.statusCode = status
  res.end(JSON.stringify(data))
}

const readBody = (req: IncomingMessage) => new Promise<string>(resolve => {
  const chunks: Buffer[] = []
  req.on('data', c => chunks.push(c))
  req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')))
})

const handler: Connect.NextHandleFunction = async (req, res, next) => {
  try {
    const url = new URL(req.url ?? '/', 'http://local')
    const path = url.pathname
    const method = (req.method ?? 'GET').toUpperCase()

    if (method === 'GET' && path === '/menu/flavors')  return json(res, FLAVORS)
    if (method === 'GET' && path === '/menu/toppings') return json(res, TOPPINGS)
    if (method === 'GET' && path === '/menu/sizes')    return json(res, SIZES)

    if (method === 'GET' && path === '/orders/queue/status') {
      return json(res, {
        pendingCount: state.orders.filter(o => !o.completed).length,
        completedToday: state.orders.filter(o => o.completed).length,
        nextOrderPrepTime: 4,
      })
    }

    if (method === 'GET' && path === '/orders') {
      const completed = url.searchParams.get('completed')
      if (completed === 'true')  return json(res, state.orders.filter(o => o.completed))
      if (completed === 'false') return json(res, state.orders.filter(o => !o.completed))
      return json(res, state.orders)
    }

    if (method === 'POST' && path === '/orders') {
      const body = JSON.parse((await readBody(req)) || '{}')
      const order = makeOrder(state.nextId++, body.customerName, body.flavorId, body.sizeId, body.toppingIds ?? [], body.pickupTime, false)
      state.orders.push(order)
      return json(res, order, 201)
    }

    const completeMatch = path.match(/^\/orders\/(\d+)\/complete$/)
    if (method === 'PUT' && completeMatch) {
      const id = Number(completeMatch[1])
      const o = state.orders.find(x => x.id === id)
      if (o) { o.completed = true; return json(res, o) }
      return json(res, { error: 'not_found' }, 404)
    }

    const deleteMatch = path.match(/^\/orders\/(\d+)$/)
    if (method === 'DELETE' && deleteMatch) {
      const id = Number(deleteMatch[1])
      state.orders = state.orders.filter(x => x.id !== id)
      return json(res, { ok: true })
    }

    next()
  } catch (err) {
    json(res, { error: (err as Error).message }, 500)
  }
}
