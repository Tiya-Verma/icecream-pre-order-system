# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Shape

A full-stack ice-cream pre-order system. Three coexisting code trees:

- `backend/` — **Spring Boot 3.4 + Java 21 + JPA + H2** REST API. Active.
- `frontend/` — **React 19 + Vite 7 + Tailwind v4 + Framer Motion** SPA. Active.
- `src/` — **Legacy Java** (Swing GUI + console + JSON file persistence). Pre-migration code; kept for reference. Not used by the web app.

The legacy `src/` tree is the original CPSC210 academic project. The Spring Boot backend and React frontend supersede it but live alongside in the repo.

---

## Commands

### Backend (Spring Boot)

```bash
cd backend

# Run with dev profile (enables Swagger UI + H2 console)
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev

# Run all tests
./mvnw test

# Run a single test class / method
./mvnw test -Dtest=OrderServiceTest
./mvnw test -Dtest=OrderServiceTest#placeOrder_savesAndBroadcasts

# Package
./mvnw clean package
```

Endpoints when running:
- API base: `http://localhost:8080/api`
- Swagger UI (dev only): `http://localhost:8080/swagger-ui.html`
- H2 console (dev only): `http://localhost:8080/h2-console`
- WebSocket (STOMP/SockJS): `ws://localhost:8080/ws`, broadcasts on `/topic/orders`

### Frontend (React)

```bash
cd frontend
npm install
npm run dev      # Vite dev server on http://localhost:5173
npm run build    # tsc -b && vite build
npm run lint     # eslint
```

Vite proxies `/api` and `/ws` to `localhost:8080`. If the backend is not running, the custom Vite plugin in `frontend/dev/mock-plugin.ts` detects this on startup and serves in-memory mock JSON for `/api/*` so frontend work isn't blocked.

### Legacy Java (rarely needed)

```bash
bash compile.sh
java -cp "lib/*:bin" ui.Main         # console app
java -cp "lib/*:bin" ui.MainGUI      # Swing GUI
```

---

## Architecture

### Backend layering (`backend/src/main/java/com/icecreamshop/`)

```
controller/  → service/  → repository/  → model/entity/
   ↓
   dto/  (request/response records — never expose entities directly)
   exception/  (RestControllerAdvice + custom NotFoundExceptions)
   config/  (CORS, WebSocket/STOMP, OpenAPI, DataInitializer seeds menu)
```

- `OrderController` — `/api/orders` CRUD + `GET /queue/status`
- `MenuController` — `/api/menu/{flavors,toppings,sizes}` (read-only)
- `OrderService` is `@Transactional` and broadcasts `OrderStatusUpdate` events (PLACED/COMPLETED/CANCELLED) to `/topic/orders` via `SimpMessagingTemplate` after every mutation
- `DataInitializer` seeds menu data on startup (idempotent — checks `flavorRepository.count()` first)
- `GlobalExceptionHandler` returns `ErrorResponse` records; validation errors collapse to a single 400

### Frontend structure (`frontend/src/`)

```
pages/         Landing, OrderBuilder, QueueDashboard, MenuPage  (react-router-dom v7)
components/    FlavorCard, OrderCard, SizeSelector, etc. (Tailwind v4 utility-first)
api/           axios client + per-resource modules (orders.ts, menu.ts)
hooks/         useMenu, useOrders, useOrderQueue (TanStack Query + STOMP subscription)
types/         shared TS types matching backend DTOs
```

- `api/client.ts` is the shared axios instance. In dev, a response interceptor falls back to `mock.ts` on 5xx/network errors so the UI keeps rendering when the backend is down.
- `hooks/useOrderQueue.ts` opens a STOMP connection over SockJS to `/ws`, subscribes to `/topic/orders`, and reduces `OrderStatusUpdate` events into a live order list. It self-deactivates after 2 failed connect attempts in dev to avoid log spam.

### Data contract

The `PlaceOrderRequest` (frontend → `POST /api/orders`) carries `flavorId`, `sizeId`, `toppingIds[]`, `customerName`, `pickupTime`. Backend computes `estimatedPrepTime = 5 + (toppings × 2)` minutes and `totalPrice = (flavorPrice + Σ toppingPrices) × size.priceMultiplier`. Frontend never recomputes prices — always trust the response.

### Profile / environment behavior

- **Default profile**: Swagger and H2 console disabled (production-safe).
- **`dev` profile** (`application-dev.properties`): both enabled.
- CORS origins are configurable via `cors.allowed-origins` (default: `localhost:5173,localhost:4173`). `*` is rejected at startup because credentials are allowed.
- DB credentials read from `DB_USERNAME` / `DB_PASSWORD` env vars (default `sa` / empty for H2).

---

## Conventions

- **Java**: constructor injection only (no `@Autowired` field injection). DTOs are `record` types. Services are `@Transactional` at class level.
- **TypeScript**: strict mode, ESLint enforced. Prefer named exports.
- **Tests**: JUnit 5 + Spring Boot Test on the backend. No frontend test runner configured yet.
- The legacy `src/` tree follows CPSC210 UBC style (`REQUIRES`/`MODIFIES`/`EFFECTS` Javadoc). Don't propagate that style into the Spring Boot code.

---

## Things to know

- **Port 8080 conflict** — if `./mvnw spring-boot:run` fails to bind, an old instance is likely still running. Don't change the port; kill the process.
- **`Order.nextOrderId` static field in legacy code** is replaced by JPA auto-generated IDs in `OrderEntity` — don't try to keep them in sync.
- **No frontend test runner**. If adding tests, install Vitest; don't assume one exists.
- **`.playwright-mcp/` and many `*.png` screenshots in repo root** are MCP playwright session artifacts — not source assets. Don't reference them from code.
- Detailed product/UX context lives in `.claude/CLAUDE.md` and `docs/plans/`.

---

## graphify

This project has a graphify knowledge graph at `graphify-out/`.

- Before answering architecture or codebase questions, read `graphify-out/GRAPH_REPORT.md` for god nodes and community structure.
- If `graphify-out/wiki/index.md` exists, navigate it instead of reading raw files.
- After modifying code files in this session, run `graphify update .` to keep the graph current (AST-only, no API cost).
