# Graph Report - .  (2026-04-21)

## Corpus Check
- 95 files · ~55,189 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 553 nodes · 976 edges · 59 communities detected
- Extraction: 56% EXTRACTED · 44% INFERRED · 0% AMBIGUOUS · INFERRED: 429 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- [[_COMMUNITY_Legacy Persistence & UI|Legacy Persistence & UI]]
- [[_COMMUNITY_Menu DTOs & Tests|Menu DTOs & Tests]]
- [[_COMMUNITY_Order Entity & Backend Tests|Order Entity & Backend Tests]]
- [[_COMMUNITY_Event Domain Model|Event Domain Model]]
- [[_COMMUNITY_Order Domain Model|Order Domain Model]]
- [[_COMMUNITY_Approach B Architecture|Approach B Architecture]]
- [[_COMMUNITY_Sorbet Summer Redesign|Sorbet Summer Redesign]]
- [[_COMMUNITY_Order Service & Controller|Order Service & Controller]]
- [[_COMMUNITY_Console UI Flow|Console UI Flow]]
- [[_COMMUNITY_Menu Service Layer|Menu Service Layer]]
- [[_COMMUNITY_Topping Entity|Topping Entity]]
- [[_COMMUNITY_Flavor Entity|Flavor Entity]]
- [[_COMMUNITY_JSON Parser Internals|JSON Parser Internals]]
- [[_COMMUNITY_Order REST Controller|Order REST Controller]]
- [[_COMMUNITY_Flavor Domain Class|Flavor Domain Class]]
- [[_COMMUNITY_Menu Configuration|Menu Configuration]]
- [[_COMMUNITY_Exception Handler Tests|Exception Handler Tests]]
- [[_COMMUNITY_Spring Boot Bootstrap|Spring Boot Bootstrap]]
- [[_COMMUNITY_Size Entity|Size Entity]]
- [[_COMMUNITY_Order React Hooks|Order React Hooks]]
- [[_COMMUNITY_Menu REST Controller|Menu REST Controller]]
- [[_COMMUNITY_Global Exception Handler|Global Exception Handler]]
- [[_COMMUNITY_Order Builder Page|Order Builder Page]]
- [[_COMMUNITY_Menu React Hooks|Menu React Hooks]]
- [[_COMMUNITY_WebSocket Configuration|WebSocket Configuration]]
- [[_COMMUNITY_ViteReact Scaffold|Vite/React Scaffold]]
- [[_COMMUNITY_App Context Test|App Context Test]]
- [[_COMMUNITY_OpenAPISwagger Config|OpenAPI/Swagger Config]]
- [[_COMMUNITY_CORS Configuration|CORS Configuration]]
- [[_COMMUNITY_MenuItem Not Found Exception|MenuItem Not Found Exception]]
- [[_COMMUNITY_Order Not Found Exception|Order Not Found Exception]]
- [[_COMMUNITY_Console Main Entry|Console Main Entry]]
- [[_COMMUNITY_Swing GUI Entry|Swing GUI Entry]]
- [[_COMMUNITY_Writable Interface|Writable Interface]]
- [[_COMMUNITY_Frontend Entry Points|Frontend Entry Points]]
- [[_COMMUNITY_Flavor Card Component|Flavor Card Component]]
- [[_COMMUNITY_Topping Chip Component|Topping Chip Component]]
- [[_COMMUNITY_Navigation Component|Navigation Component]]
- [[_COMMUNITY_Order Card Component|Order Card Component]]
- [[_COMMUNITY_Flavor Theme Hook|Flavor Theme Hook]]
- [[_COMMUNITY_Order Queue Hook|Order Queue Hook]]
- [[_COMMUNITY_Topping Repository|Topping Repository]]
- [[_COMMUNITY_Flavor Repository|Flavor Repository]]
- [[_COMMUNITY_Size Repository|Size Repository]]
- [[_COMMUNITY_Error Response DTO|Error Response DTO]]
- [[_COMMUNITY_ESLint Config|ESLint Config]]
- [[_COMMUNITY_Vite Config|Vite Config]]
- [[_COMMUNITY_Vite Types|Vite Types]]
- [[_COMMUNITY_Frontend Type Definitions|Frontend Type Definitions]]
- [[_COMMUNITY_Queue Stats Bar|Queue Stats Bar]]
- [[_COMMUNITY_Size Selector Component|Size Selector Component]]
- [[_COMMUNITY_Order Summary Card|Order Summary Card]]
- [[_COMMUNITY_Menu API Client|Menu API Client]]
- [[_COMMUNITY_Orders API Client|Orders API Client]]
- [[_COMMUNITY_HTTP Client|HTTP Client]]
- [[_COMMUNITY_Queue Dashboard Page|Queue Dashboard Page]]
- [[_COMMUNITY_Menu Page|Menu Page]]
- [[_COMMUNITY_Place Order Request DTO|Place Order Request DTO]]
- [[_COMMUNITY_Queue Status Response DTO|Queue Status Response DTO]]

## God Nodes (most connected - your core abstractions)
1. `IceCreamShopAppGUI` - 32 edges
2. `Order` - 22 edges
3. `Spring Boot + React Full-Stack Implementation Plan` - 22 edges
4. `OrderQueue` - 21 edges
5. `OrderEntity` - 20 edges
6. `OrderTest` - 17 edges
7. `IceCreamShopApp` - 17 edges
8. `Sorbet Summer Frontend Redesign Plan` - 17 edges
9. `JsonReader` - 12 edges
10. `from()` - 11 edges

## Surprising Connections (you probably didn't know these)
- `UML Design Diagram` --references--> `Order`  [INFERRED]
  UML_Design_Diagram.pdf → src/main/model/Order.java
- `Phase 4 Task 2 Event Log Sample` --references--> `Order`  [EXTRACTED]
  README.md → src/main/model/Order.java
- `Task 2: JPA Entities (FlavorEntity, ToppingEntity, SizeEntity, OrderEntity)` --conceptually_related_to--> `Order`  [INFERRED]
  docs/plans/2026-03-08-spring-boot-react-fullstack.md → src/main/model/Order.java
- `Task 6: MenuService + DataInitializer` --shares_data_with--> `MenuConfig`  [INFERRED]
  docs/plans/2026-03-08-spring-boot-react-fullstack.md → src/main/model/MenuConfig.java
- `OrderQueue SRP Violation (Phase 4 Task 3 rationale)` --rationale_for--> `OrderQueue`  [EXTRACTED]
  README.md → src/main/model/OrderQueue.java

## Hyperedges (group relationships)
- **Spring Boot Backend Architecture Layers** — springboot_plan_task2_jpa_entities, springboot_plan_task3_jpa_repositories, springboot_plan_task7_order_service, springboot_plan_task9_order_controller, springboot_plan_task4_dtos_exceptions [EXTRACTED 0.90]
- **Real-Time Order Update Flow (server broadcast to client)** — springboot_plan_task10_websocket_cors_openapi, springboot_plan_task13_query_hooks_websocket, springboot_plan_task16_live_queue_dashboard, springboot_plan_stomp_websocket [EXTRACTED 0.90]
- **Flavor-Reactive Theming System (CSS vars + hook + consumer components)** — sorbet_design_flavor_reactive_concept, sorbet_design_css_property_animation, sorbet_plan_task2_useflavortheme_hook, sorbet_plan_task5_flavorcard_blob, sorbet_plan_task4_app_layout_blob [EXTRACTED 0.90]

## Communities

### Community 0 - "Legacy Persistence & UI"
Cohesion: 0.06
Nodes (11): JsonReaderTest, JsonTest, JsonWriter, JsonWriterTest, OrderProcessorTest, OrderQueue, OrderQueueTest, PersistenceIntegrationTest (+3 more)

### Community 1 - "Menu DTOs & Tests"
Cohesion: 0.07
Nodes (8): from(), FlavorTest, Size, from(), SizeTest, Topping, from(), ToppingTest

### Community 2 - "Order Entity & Backend Tests"
Cohesion: 0.09
Nodes (5): EventLog, OrderEntity, OrderEntityTest, OrderRepositoryTest, OrderServiceTest

### Community 3 - "Event Domain Model"
Cohesion: 0.1
Nodes (2): Event, IceCreamShopAppGUI

### Community 4 - "Order Domain Model"
Cohesion: 0.1
Nodes (3): Order, from(), OrderTest

### Community 5 - "Approach B Architecture"
Cohesion: 0.08
Nodes (32): REST API Endpoints Catalog, Approach B Session Prompt (Spring Boot + React), Google SWE Recruiter Goal (portfolio centerpiece rationale), No Three.js Decision (pure React + CSS), Strict Backend Layering (controller/service/repository/dto), Three Pages (Order Builder, Live Queue, Menu), OrderProcessor, OrderProcessor Refactor Proposal (+24 more)

### Community 6 - "Sorbet Summer Redesign"
Cohesion: 0.08
Nodes (30): Warm Cream/Chocolate/Strawberry Design Palette, Sweet Ice Cream Illustration (kawaii bears on chocolate cone, pastel palette), Ice-Cream Shop Pre-Order System, User Stories (pre-order, browse, cancel, save/load), Alfa Slab One + Nunito Typography System, Organic Blob Shapes Visual Language, CSS Confetti Success State, CSS @property Animatable Custom Properties (+22 more)

### Community 7 - "Order Service & Controller"
Cohesion: 0.1
Nodes (6): OrderControllerTest, OrderRepository, OrderService, cancelled(), completed(), placed()

### Community 8 - "Console UI Flow"
Cohesion: 0.16
Nodes (1): IceCreamShopApp

### Community 9 - "Menu Service Layer"
Cohesion: 0.14
Nodes (3): MenuControllerTest, MenuService, MenuServiceTest

### Community 10 - "Topping Entity"
Cohesion: 0.18
Nodes (1): ToppingEntity

### Community 11 - "Flavor Entity"
Cohesion: 0.18
Nodes (1): FlavorEntity

### Community 12 - "JSON Parser Internals"
Cohesion: 0.33
Nodes (1): JsonReader

### Community 13 - "Order REST Controller"
Cohesion: 0.22
Nodes (1): OrderController

### Community 14 - "Flavor Domain Class"
Cohesion: 0.22
Nodes (1): Flavor

### Community 15 - "Menu Configuration"
Cohesion: 0.33
Nodes (2): MenuConfig, Task 6: MenuService + DataInitializer

### Community 16 - "Exception Handler Tests"
Cohesion: 0.29
Nodes (2): GlobalExceptionHandlerTest, TestController

### Community 17 - "Spring Boot Bootstrap"
Cohesion: 0.29
Nodes (2): DataInitializer, IceCreamShopApplication

### Community 18 - "Size Entity"
Cohesion: 0.29
Nodes (1): SizeEntity

### Community 19 - "Order React Hooks"
Cohesion: 0.33
Nodes (0): 

### Community 20 - "Menu REST Controller"
Cohesion: 0.33
Nodes (1): MenuController

### Community 21 - "Global Exception Handler"
Cohesion: 0.33
Nodes (1): GlobalExceptionHandler

### Community 22 - "Order Builder Page"
Cohesion: 0.5
Nodes (3): canAdvance(), nowTime(), toggleTopping()

### Community 23 - "Menu React Hooks"
Cohesion: 0.5
Nodes (0): 

### Community 24 - "WebSocket Configuration"
Cohesion: 0.5
Nodes (1): WebSocketConfig

### Community 25 - "Vite/React Scaffold"
Cohesion: 0.5
Nodes (4): Type-Aware ESLint Configuration Recommendation, React + TypeScript + Vite Template, React Logo SVG (Vite Scaffold Asset), Vite Logo SVG (Favicon)

### Community 26 - "App Context Test"
Cohesion: 0.67
Nodes (1): IceCreamShopApplicationTests

### Community 27 - "OpenAPI/Swagger Config"
Cohesion: 0.67
Nodes (1): OpenApiConfig

### Community 28 - "CORS Configuration"
Cohesion: 0.67
Nodes (1): CorsConfig

### Community 29 - "MenuItem Not Found Exception"
Cohesion: 0.67
Nodes (1): MenuItemNotFoundException

### Community 30 - "Order Not Found Exception"
Cohesion: 0.67
Nodes (1): OrderNotFoundException

### Community 31 - "Console Main Entry"
Cohesion: 0.67
Nodes (1): Main

### Community 32 - "Swing GUI Entry"
Cohesion: 0.67
Nodes (1): MainGUI

### Community 33 - "Writable Interface"
Cohesion: 0.67
Nodes (1): Writable

### Community 34 - "Frontend Entry Points"
Cohesion: 1.0
Nodes (0): 

### Community 35 - "Flavor Card Component"
Cohesion: 1.0
Nodes (0): 

### Community 36 - "Topping Chip Component"
Cohesion: 1.0
Nodes (0): 

### Community 37 - "Navigation Component"
Cohesion: 1.0
Nodes (0): 

### Community 38 - "Order Card Component"
Cohesion: 1.0
Nodes (0): 

### Community 39 - "Flavor Theme Hook"
Cohesion: 1.0
Nodes (0): 

### Community 40 - "Order Queue Hook"
Cohesion: 1.0
Nodes (0): 

### Community 41 - "Topping Repository"
Cohesion: 1.0
Nodes (1): ToppingRepository

### Community 42 - "Flavor Repository"
Cohesion: 1.0
Nodes (1): FlavorRepository

### Community 43 - "Size Repository"
Cohesion: 1.0
Nodes (1): SizeRepository

### Community 44 - "Error Response DTO"
Cohesion: 1.0
Nodes (0): 

### Community 45 - "ESLint Config"
Cohesion: 1.0
Nodes (0): 

### Community 46 - "Vite Config"
Cohesion: 1.0
Nodes (0): 

### Community 47 - "Vite Types"
Cohesion: 1.0
Nodes (0): 

### Community 48 - "Frontend Type Definitions"
Cohesion: 1.0
Nodes (0): 

### Community 49 - "Queue Stats Bar"
Cohesion: 1.0
Nodes (0): 

### Community 50 - "Size Selector Component"
Cohesion: 1.0
Nodes (0): 

### Community 51 - "Order Summary Card"
Cohesion: 1.0
Nodes (0): 

### Community 52 - "Menu API Client"
Cohesion: 1.0
Nodes (0): 

### Community 53 - "Orders API Client"
Cohesion: 1.0
Nodes (0): 

### Community 54 - "HTTP Client"
Cohesion: 1.0
Nodes (0): 

### Community 55 - "Queue Dashboard Page"
Cohesion: 1.0
Nodes (0): 

### Community 56 - "Menu Page"
Cohesion: 1.0
Nodes (0): 

### Community 57 - "Place Order Request DTO"
Cohesion: 1.0
Nodes (0): 

### Community 58 - "Queue Status Response DTO"
Cohesion: 1.0
Nodes (0): 

## Knowledge Gaps
- **36 isolated node(s):** `ToppingRepository`, `FlavorRepository`, `SizeRepository`, `User Stories (pre-order, browse, cancel, save/load)`, `JSON Save/Load Orders Feature` (+31 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **Thin community `Frontend Entry Points`** (2 nodes): `App.tsx`, `main.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Flavor Card Component`** (2 nodes): `FlavorCard()`, `FlavorCard.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Topping Chip Component`** (2 nodes): `ToppingChip.tsx`, `ToppingChip()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Navigation Component`** (2 nodes): `Navigation.tsx`, `Navigation()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Order Card Component`** (2 nodes): `OrderCard.tsx`, `OrderCard()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Flavor Theme Hook`** (2 nodes): `useFlavorTheme.ts`, `useFlavorTheme()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Order Queue Hook`** (2 nodes): `useOrderQueue.ts`, `useOrderQueue()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Topping Repository`** (2 nodes): `ToppingRepository.java`, `ToppingRepository`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Flavor Repository`** (2 nodes): `FlavorRepository.java`, `FlavorRepository`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Size Repository`** (2 nodes): `SizeRepository.java`, `SizeRepository`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Error Response DTO`** (2 nodes): `ErrorResponse.java`, `ErrorResponse()`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `ESLint Config`** (1 nodes): `eslint.config.js`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Vite Config`** (1 nodes): `vite.config.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Vite Types`** (1 nodes): `vite-env.d.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Frontend Type Definitions`** (1 nodes): `index.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Queue Stats Bar`** (1 nodes): `QueueStatsBar.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Size Selector Component`** (1 nodes): `SizeSelector.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Order Summary Card`** (1 nodes): `OrderSummaryCard.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Menu API Client`** (1 nodes): `menu.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Orders API Client`** (1 nodes): `orders.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `HTTP Client`** (1 nodes): `client.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Queue Dashboard Page`** (1 nodes): `QueueDashboard.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Menu Page`** (1 nodes): `MenuPage.tsx`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Place Order Request DTO`** (1 nodes): `PlaceOrderRequest.java`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.
- **Thin community `Queue Status Response DTO`** (1 nodes): `QueueStatusResponse.java`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Spring Boot + React Full-Stack Implementation Plan` connect `Approach B Architecture` to `Menu Configuration`?**
  _High betweenness centrality (0.135) - this node is a cross-community bridge._
- **Why does `Order` connect `Order Domain Model` to `Legacy Persistence & UI`, `Approach B Architecture`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **Why does `Task 2: JPA Entities (FlavorEntity, ToppingEntity, SizeEntity, OrderEntity)` connect `Approach B Architecture` to `Order Domain Model`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `Order` (e.g. with `Task 2: JPA Entities (FlavorEntity, ToppingEntity, SizeEntity, OrderEntity)` and `UML Design Diagram`) actually correct?**
  _`Order` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 3 inferred relationships involving `Spring Boot + React Full-Stack Implementation Plan` (e.g. with `OrderProcessor Refactor Proposal` and `Approach B Session Prompt (Spring Boot + React)`) actually correct?**
  _`Spring Boot + React Full-Stack Implementation Plan` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `OrderQueue` (e.g. with `JSON Save/Load Orders Feature` and `UML Design Diagram`) actually correct?**
  _`OrderQueue` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `ToppingRepository`, `FlavorRepository`, `SizeRepository` to the rest of the system?**
  _36 weakly-connected nodes found - possible documentation gaps or missing edges._