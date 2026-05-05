import type { Flavor, Order, QueueStatus, Size, Topping, PlaceOrderRequest } from '../types'

/**
 * Dev-only mock data + fake "server" state. Activated by the axios error
 * interceptor when the real backend returns a network/5xx error in dev mode,
 * so the frontend can be explored without Spring Boot running.
 */

const FLAVORS: Flavor[] = [
  { id: 1, name: 'Vanilla',             price: 3.50, available: true },
  { id: 2, name: 'Chocolate',           price: 4.00, available: true },
  { id: 3, name: 'Strawberry',          price: 3.75, available: true },
  { id: 4, name: 'Mint Chocolate Chip', price: 4.25, available: true },
  { id: 5, name: 'Cookie Dough',        price: 4.50, available: true },
]

const TOPPINGS: Topping[] = [
  { id: 1, name: 'Sprinkles',        price: 0.50, available: true },
  { id: 2, name: 'Nuts',             price: 1.00, available: true },
  { id: 3, name: 'Marshmallow',      price: 1.00, available: true },
  { id: 4, name: 'Chocolate Chips',  price: 0.75, available: true },
  { id: 5, name: 'Caramel Drizzle',  price: 0.75, available: true },
  { id: 6, name: 'Berries',          price: 0.25, available: true },
  { id: 7, name: 'Waffle Pieces',    price: 0.50, available: true },
]

const SIZES: Size[] = [
  { id: 1, name: 'Small',  priceMultiplier: 1.0 },
  { id: 2, name: 'Medium', priceMultiplier: 1.25 },
  { id: 3, name: 'Large',  priceMultiplier: 1.5 },
]

const seedOrder = (id: number, name: string, flavorId: number, sizeId: number, toppingIds: number[], pickup: string, done: boolean): Order => {
  const flavor = FLAVORS.find(f => f.id === flavorId)!
  const size = SIZES.find(s => s.id === sizeId)!
  const toppings = TOPPINGS.filter(t => toppingIds.includes(t.id))
  const total = (flavor.price + toppings.reduce((s, t) => s + t.price, 0)) * size.priceMultiplier
  return {
    id, customerName: name, flavor, size, toppings,
    pickupTime: pickup, completed: done,
    estimatedPrepTime: 3 + toppings.length,
    totalPrice: total,
    placedAt: new Date().toISOString(),
  }
}

const nextPickup = (mins: number) => {
  const d = new Date(Date.now() + mins * 60_000)
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const state = {
  orders: [
    seedOrder(1024, 'Maya',   4, 2, [4],      nextPickup(5),  false),
    seedOrder(1025, 'Devon',  3, 1, [6, 7],   nextPickup(8),  false),
    seedOrder(1026, 'Priya',  5, 3, [1, 4, 5], nextPickup(12), false),
    seedOrder(1020, 'Rafael', 1, 1, [1],      nextPickup(-6), true),
    seedOrder(1021, 'Noah',   2, 2, [4, 5],   nextPickup(-12), true),
  ],
  nextId: 1027,
}

export function mockResolve(url: string, method: string, body: unknown, params?: Record<string, unknown>) {
  const u = url.replace(/^\/?api/, '')

  if (method === 'get' && u === '/menu/flavors')  return FLAVORS
  if (method === 'get' && u === '/menu/toppings') return TOPPINGS
  if (method === 'get' && u === '/menu/sizes')    return SIZES

  if (method === 'get' && u === '/orders/queue/status') {
    const status: QueueStatus = {
      pendingCount: state.orders.filter(o => !o.completed).length,
      completedToday: state.orders.filter(o => o.completed).length,
      nextOrderPrepTime: 4,
    }
    return status
  }

  if (method === 'get' && u === '/orders') {
    const completed = params?.completed ?? (url.includes('completed=true') ? true : url.includes('completed=false') ? false : undefined)
    if (completed === true  || completed === 'true')  return state.orders.filter(o => o.completed)
    if (completed === false || completed === 'false') return state.orders.filter(o => !o.completed)
    return state.orders
  }

  if (method === 'post' && u === '/orders') {
    const req = body as PlaceOrderRequest
    const order = seedOrder(
      state.nextId++,
      req.customerName,
      req.flavorId,
      req.sizeId,
      req.toppingIds,
      req.pickupTime,
      false,
    )
    state.orders.push(order)
    return order
  }

  if (method === 'put' && /^\/orders\/\d+\/complete$/.test(u)) {
    const id = Number(u.match(/\d+/)![0])
    const o = state.orders.find(x => x.id === id)
    if (o) o.completed = true
    return o
  }

  if (method === 'delete' && /^\/orders\/\d+$/.test(u)) {
    const id = Number(u.match(/\d+/)![0])
    state.orders = state.orders.filter(x => x.id !== id)
    return { ok: true }
  }

  throw new Error(`mock: unhandled ${method.toUpperCase()} ${url}`)
}
