# Approach B — New Session Implementation Prompt

Paste the following verbatim into a new Claude Code session to implement Approach B.

---

## PROMPT (copy everything below this line)

---

I want to transform this ice cream pre-order system into a full-stack web application that blows Google SWE recruiters' minds. Read `.claude/CLAUDE.md` first for the full project context.

**The goal**: A Spring Boot REST API backend + a stunning, production-grade React frontend — visually exceptional design, real-time updates, clean architecture. No Three.js. Pure React + CSS/animations.

Use the `superpowers:writing-plans` skill to create a detailed implementation plan before touching any code.

---

## What Already Exists (do NOT redo)

- Java domain model: `src/main/model/` — `Order`, `OrderQueue`, `OrderProcessor`, `Flavor`, `Size`, `Topping`, `MenuConfig`, `EventLog` — keep this, adapt it for Spring Boot
- Frontend placeholder: `frontend/` (React 19 + Vite + TypeScript, Three.js already removed)
- Design debt already fixed: `OrderProcessor` extracted, `AtomicInteger` for IDs, `MenuConfig` centralizes menu data
- Skills available: `/spring-endpoint` (scaffold full endpoint stack), `/dev-servers` (start servers)
- MCP server: use **context7** for live Spring Boot, React, and Tailwind documentation lookups
- Agents available: `security-reviewer`, `api-documenter` — run these after implementation

---

## Backend: Spring Boot REST API

### Setup
- Create `backend/` directory with Maven (`pom.xml`)
- Spring Boot 3.x, Java 17+
- Dependencies: `spring-boot-starter-web`, `spring-boot-starter-data-jpa`, `spring-boot-starter-websocket`, `springdoc-openapi-starter-webmvc-ui`, `h2` (in-memory DB for portfolio), `spring-boot-starter-validation`
- Package: `com.icecreamshop`

### Architecture (strict layering)
```
controller/   → REST endpoints (no business logic)
service/      → Business logic (migrated from OrderProcessor + OrderQueue)
repository/   → JPA repositories
model/entity/ → JPA entities (adapted from existing domain model)
dto/          → Request/Response records (Java records preferred)
websocket/    → WebSocket config + order update handler
config/       → CORS, OpenAPI, WebSocket config
exception/    → Domain exceptions + @ControllerAdvice error handler
```

### API Endpoints
```
GET    /api/menu/flavors          → list all flavors
GET    /api/menu/toppings         → list all toppings
GET    /api/menu/sizes            → list all sizes
GET    /api/orders                → list all orders (query param: ?status=pending|completed)
GET    /api/orders/{id}           → get order by ID
POST   /api/orders                → place new order
PUT    /api/orders/{id}/complete  → mark order as completed
DELETE /api/orders/{id}           → cancel/remove order
GET    /api/orders/queue/status   → queue stats (pending count, next prep time, etc.)
```

### WebSocket
- Endpoint: `/ws/orders`
- Broadcast a `OrderStatusUpdate` message to all subscribers whenever an order is added, completed, or cancelled
- Use Spring's `SimpMessagingTemplate` with STOMP over SockJS

### Data
- Pre-seed the DB with the full menu on startup (use a `DataInitializer` `@Component`)
- Menu data: see `MenuConfig.java` for exact flavors/toppings/sizes and prices
- Pricing formula: `(flavorPrice + sum(toppingPrices)) × size.priceMultiplier`

### Quality bars
- All inputs validated with `@Valid` + `@NotBlank`/`@Min`
- Global `@ControllerAdvice` maps exceptions to proper HTTP status codes
- `@Operation` annotations on every endpoint (Swagger at `/swagger-ui.html`)
- Unit tests: `@WebMvcTest` for controllers, `@DataJpaTest` for repositories
- Constructor injection only (no `@Autowired` on fields)

---

## Frontend: Visually Stunning React UI

### Design Direction
This is the portfolio centrepiece. It should feel like a real product, not a tutorial CRUD app.

**Aesthetic**: Warm, premium ice cream shop — think Jeni's or Salt & Straw meets a modern SaaS dashboard. Pastel pinks/creams as base, rich brown/chocolate accents, smooth micro-animations.

**Design tokens to use throughout**:
- Background: `#FFF8F0` (warm cream)
- Primary: `#D2691E` (chocolate brown)
- Accent: `#FF6B9D` (strawberry pink)
- Surface: `#FFFFFF`
- Success: `#4CAF50`
- Font: `Inter` or `DM Sans` (Google Fonts)

### Pages / Views

**1. Order Builder (main view)**
- Left panel: step-by-step order form
  - Step 1: Pick a flavor (visual cards with color-coded cards, price shown)
  - Step 2: Pick a size (S/M/L shown as visual size comparison)
  - Step 3: Pick toppings (multi-select chips/pills with price)
  - Step 4: Enter name + pickup time
  - Live price calculator updating at each step
- Right panel: animated order summary card that updates as selections change
- "Place Order" button with loading state and success animation (confetti or ice cream emoji animation)

**2. Live Order Queue (staff dashboard)**
- Real-time order board that updates via WebSocket (no page refresh)
- Pending orders shown as cards in a kanban-style column
- "Complete Order" button on each card with smooth slide-out animation
- Completed orders column with fade-in
- Queue stats bar: pending count, estimated wait time, orders completed today

**3. Menu Page**
- Clean grid of all flavors with prices
- Organized toppings and sizes display
- Purely informational, great visual hierarchy

### Technical Stack
- React 19 + TypeScript (strict)
- Vite (already configured)
- Tailwind CSS (add this) — utility-first, keeps code clean
- `@tanstack/react-query` — server state, caching, loading/error states
- `framer-motion` — page transitions, card animations, order placement animation
- `sockjs-client` + `@stomp/stompjs` — WebSocket real-time connection
- `react-router-dom` v6 — routing between Order Builder, Queue, Menu pages
- `axios` — typed API client with base URL from `import.meta.env.VITE_API_URL`

### API Integration
- Create `src/api/client.ts` — axios instance with base URL
- Create `src/api/orders.ts`, `src/api/menu.ts` — typed API functions
- Use React Query for all data fetching (loading/error/success states handled)
- WebSocket hook: `src/hooks/useOrderQueue.ts` — STOMP subscription, returns live order list

### Quality bars
- TypeScript strict mode — no `any` types
- All loading/error states handled gracefully (skeleton loaders, error boundaries)
- Responsive: works on mobile and desktop
- ESLint passing with zero warnings

---

## Development Order

1. Set up Spring Boot project structure + Maven dependencies
2. Create JPA entities (adapt from existing domain model)
3. Implement Repository + Service layers + data seeder
4. Implement REST controllers (use `/spring-endpoint` skill)
5. Add WebSocket config + order broadcast
6. Run `security-reviewer` agent on backend
7. Run `api-documenter` agent to generate OpenAPI spec
8. Set up React project additions (Tailwind, React Query, Framer Motion, Router)
9. Build API client layer (axios + React Query hooks)
10. Implement Order Builder UI (the wow piece)
11. Implement Live Queue dashboard with WebSocket
12. Implement Menu page
13. End-to-end test: place order via UI, verify appears in queue, mark complete, verify real-time update
14. Run Playwright E2E tests if available

---

## After Implementation

Run these in sequence:
1. `security-reviewer` agent on all new code
2. `api-documenter` agent to ensure Swagger is accurate
3. `/dev-servers` skill to verify both servers run together cleanly

---

## Context & Tooling Reminder

- Use **context7** MCP for Spring Boot, React Query, Framer Motion, Tailwind, and STOMP docs (always get current version-accurate examples)
- Use **frontend-design** plugin skill for UI components — it generates distinctive, non-generic designs
- Use **feature-dev** plugin for any complex feature that needs architecture planning
- Use **superpowers:test-driven-development** before writing any service or controller
- Use **superpowers:verification-before-completion** before claiming anything is done
- The existing `.claude/CLAUDE.md` has domain model details, pricing formula, and build commands
