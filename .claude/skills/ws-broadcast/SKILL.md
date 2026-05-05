---
name: ws-broadcast
description: Add a WebSocket broadcast to a new OrderService mutation method (or any service that mutates queue state). Invoke when adding a method to OrderService that creates, updates, or deletes orders, to ensure the corresponding STOMP frame fires and the frontend reducer handles it.
---

# WebSocket Broadcast

Every mutation in `OrderService` must broadcast on `/topic/orders`. The frontend `useOrderQueue` hook subscribes via STOMP/SockJS and reduces these events into the live order list. Skipping the broadcast is the most common way the queue dashboard goes stale.

## Backend pattern

In `backend/src/main/java/com/icecreamshop/service/OrderService.java`:

1. **Inject `SimpMessagingTemplate`** via constructor (already injected — reuse the field).
2. **After every successful mutation**, before the method returns:
   ```java
   messagingTemplate.convertAndSend(
       "/topic/orders",
       new OrderStatusUpdate(OrderStatusUpdate.Type.PLACED, orderResponse)
   );
   ```
3. **Event type matrix**:
   | Mutation             | Event type   | Payload                     |
   |----------------------|--------------|-----------------------------|
   | `placeOrder()`       | `PLACED`     | full `OrderResponse`        |
   | `completeOrder(id)`  | `COMPLETED`  | full `OrderResponse`        |
   | `cancelOrder(id)`    | `CANCELLED`  | `{ id }` only (order is gone) |
   | (new mutation)       | (extend enum) | choose one of the above shapes |
4. **Broadcast inside the same `@Transactional` boundary** — `OrderService` is `@Transactional` at class level, so this is automatic. Don't refactor into an `@TransactionalEventListener` unless asked.
5. **Test it**: `OrderServiceTest` should verify `verify(messagingTemplate).convertAndSend(eq("/topic/orders"), any(OrderStatusUpdate.class))` for the new method.

## Frontend pattern

In `frontend/src/hooks/useOrderQueue.ts`:

1. The STOMP subscription's message handler is a reducer over `OrderStatusUpdate.Type`. **Add a case for any new event type** — silent fallthrough is the bug we're trying to prevent.
2. **Payload shape must match the backend**. If the new event sends `{ id }` only (like `CANCELLED`), the reducer can't dereference fields; if it sends a full `OrderResponse`, treat it like `PLACED`.
3. **No optimistic update collisions**. If a mutation already optimistically updates the cache (e.g. via TanStack Query's `onMutate`), the broadcast handler will arrive shortly after — make sure both paths converge on the same final state instead of double-applying.

## When extending `OrderStatusUpdate.Type`

If the new mutation needs a new event type (rare — most fit `PLACED`/`COMPLETED`/`CANCELLED`):

1. Add the enum value in `OrderStatusUpdate.java`.
2. Update the matching `type Type = ...` union in `frontend/src/types/index.ts`.
3. Add the reducer case in `useOrderQueue.ts`.
4. Run the `dto-contract-sync` skill to sweep call sites.

## Process

When invoked:

1. Identify the new/changed mutation method in `OrderService`.
2. Confirm or add the `messagingTemplate.convertAndSend` call with the correct event type and payload.
3. Confirm or add the matching reducer case in `useOrderQueue.ts`.
4. Confirm or add the `verify(messagingTemplate)...` assertion in `OrderServiceTest`.
5. Report the diff back to the user as a checklist of touched files.
