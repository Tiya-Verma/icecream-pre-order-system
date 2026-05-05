---
name: dto-contract-sync
description: Keep frontend TypeScript types in lockstep with backend Java DTOs. Invoke after editing any record in backend/src/main/java/com/icecreamshop/dto/, or when adding/renaming DTO fields, to verify the matching types in frontend/src/types/index.ts and any consuming axios call sites.
---

# DTO Contract Sync

The wire contract between Spring Boot and React is **DTOs only** — JPA entities never leak. When a Java DTO changes, the matching TypeScript type and every axios call site must change with it. This skill encodes the checklist.

## Authoritative DTOs (backend)

`backend/src/main/java/com/icecreamshop/dto/`:
- `OrderResponse` — `GET/POST /api/orders` response, also the WebSocket `PLACED`/`COMPLETED` payload
- `PlaceOrderRequest` — `POST /api/orders` body
- `OrderStatusUpdate` — STOMP frame on `/topic/orders` (wraps `OrderResponse` or `{id}`)
- `FlavorResponse`, `ToppingResponse`, `SizeResponse` — `GET /api/menu/*`
- `QueueStatusResponse` — `GET /api/orders/queue/status`

## Mirror points (frontend)

For every change to a DTO:

1. **Type**: `frontend/src/types/index.ts` — find the matching interface/type. Field names and optionality (`?`) must match `@JsonProperty` / nullability semantics on the Java side. Java `BigDecimal` and `double` both serialize as JSON `number`; map both to `number`. Java `LocalDateTime` serializes as ISO string by default; map to `string`.
2. **Axios module**: `frontend/src/api/{orders,menu}.ts` — verify request body shape (for `PlaceOrderRequest`) and response generic (`axios.post<OrderResponse>`).
3. **Hooks**: `frontend/src/hooks/{useMenu,useOrders,useOrderQueue}.ts` — TanStack Query selectors and reducers reference fields by name.
4. **Components**: `frontend/src/components/` and `frontend/src/pages/` — anywhere the DTO is destructured.
5. **STOMP reducer (if `OrderStatusUpdate` changed)**: `useOrderQueue.ts` event handler — confirm every event type (`PLACED`, `COMPLETED`, `CANCELLED`) is still handled and the payload shape matches.

## Process

When invoked:

1. List the DTO file(s) the user just changed (or that they name). Read each.
2. For each DTO, grep `frontend/src/` for the matching TypeScript type name and every field that was added/renamed/removed.
3. Produce a punch list:
   - `frontend/src/types/index.ts:LN` — field rename `oldName` → `newName`
   - `frontend/src/api/orders.ts:LN` — request body still sends `oldName`
   - `frontend/src/components/OrderCard.tsx:LN` — destructures `oldName`, must update
4. Apply the edits, or hand the punch list back to the user if they only asked for a check.

## Non-goals

- Don't recompute prices in the frontend — backend is authoritative. If a DTO change implies the frontend should derive a value, push back: it should come from the response.
- Don't introduce a code generator (e.g. `openapi-typescript`). The current convention is hand-maintained types; respect that unless the user asks otherwise.
