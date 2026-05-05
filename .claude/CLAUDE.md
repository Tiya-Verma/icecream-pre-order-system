# Ice Cream Pre-Order System — Project Notes

> Build/run commands, layering, and conventions live in the root `CLAUDE.md`. This file holds product context, domain rules, and history that don't fit there.

## Origin & Goal

Started as a CPSC210 (UBC) academic project — a Java Swing GUI + console pre-order app with JSON file persistence. Currently being transformed into a **Spring Boot REST API + React web frontend** as a portfolio-quality project. The legacy Swing/console code still lives in `src/` for reference; the active stack is `backend/` + `frontend/`.

## Domain Model

| Entity        | Key fields                                                                              |
|---------------|------------------------------------------------------------------------------------------|
| `OrderEntity` | id, customerName, FlavorEntity, SizeEntity, List<ToppingEntity>, pickupTime, completed, estimatedPrepTime |
| `FlavorEntity`| id, name, price, available                                                              |
| `SizeEntity`  | id, name, priceMultiplier (Small=1.0, Medium=1.25, Large=1.5)                          |
| `ToppingEntity`| id, name, price, available                                                             |

**Pricing**: `totalPrice = (flavorPrice + Σ toppingPrices) × size.priceMultiplier`
**Prep time**: `5 + (toppings.size × 2)` minutes

**Seeded menu** (via `DataInitializer`):
- Flavors: Vanilla $3.50, Chocolate $4.00, Strawberry $3.75, Mint Choc Chip $4.25, Cookie Dough $4.50
- Toppings: Sprinkles $0.50, Marshmallow $1.00, Choc Drizzle $0.75, Berries $0.25, Waffle $0.50
- Sizes: Small ×1.0, Medium ×1.25, Large ×1.5

(The Vite mock backend in `frontend/dev/mock-plugin.ts` mirrors a slightly larger superset — Nuts, Caramel Drizzle — used only when the real backend is offline in dev.)

## Real-time Behavior

WebSocket is the source of truth for live queue state.

- Frontend subscribes to `/topic/orders` via STOMP/SockJS in `useOrderQueue`.
- Backend `OrderService` broadcasts after every mutation:
  - `PLACED` on `placeOrder()` — payload: full `OrderResponse`
  - `COMPLETED` on `completeOrder()` — payload: full `OrderResponse`
  - `CANCELLED` on `cancelOrder()` — payload: `{ id }`
- Frontend reducer in `useOrderQueue` applies these to the in-memory order list.

## Frontend Pages

| Route       | Page             | Purpose                                                    |
|-------------|------------------|------------------------------------------------------------|
| `/`         | Landing          | Hero + brand intro                                         |
| `/order`    | OrderBuilder     | Flavor → size → toppings → place order flow                |
| `/queue`    | QueueDashboard   | Live order board (STOMP subscription)                      |
| `/menu`     | MenuPage         | Browse flavors/toppings/sizes                              |

Design language: cream canvas, Playfair Display serif, Framer Motion page transitions, real PNG photography. **No Three.js, no aurora, no glassmorphism** — earlier iterations had these and were rejected.

## Design Decisions

- **DTOs, not entities, on the wire.** All controller responses are `OrderResponse`/`FlavorResponse`/etc. records. JPA entities never leak.
- **Constructor injection** everywhere. No `@Autowired`.
- **`@Transactional` at the service class** — every public service method is a transaction boundary.
- **OpenAPI gated by profile.** Swagger and H2 console are disabled by default and only enabled under `dev`. Don't enable them globally.
- **Vite mock fallback is dev-only.** It exists so frontend work isn't blocked when the backend is down. Production builds strip it via `import.meta.env.DEV` checks.
- **The legacy Swing code violates SRP** (`OrderQueue` did persistence, state, and processing). The Spring Boot rewrite split this into `OrderService` (state transitions) + `OrderRepository` (persistence) — the way the original README said it should have been.

## What NOT to do

- Don't bring Three.js back into the frontend. It was tried and removed.
- Don't recompute prices in the frontend. Backend is authoritative.
- Don't add new features to `src/` (legacy Java). Build them in `backend/`.
- Don't introduce JSON file persistence into the new backend. JPA + H2 is the path; if/when persistence is needed across restarts, switch to file-based H2 or Postgres — not `org.json`.
- Don't allow `cors.allowed-origins=*`. The CORS config rejects it at startup since credentials are enabled.
