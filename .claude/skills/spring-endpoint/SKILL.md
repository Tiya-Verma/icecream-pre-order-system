---
name: spring-endpoint
description: Scaffold a complete Spring Boot REST endpoint stack for a given resource. Generates Controller, Service, Repository, DTOs, and unit tests following the ice cream shop architecture.
---

# Spring Endpoint Scaffolder

Given a resource name (passed as argument, e.g. `order`, `menu`, `flavor`), generate the full Spring Boot layer stack:

## What to Generate

For resource `{Resource}`:

1. **`backend/src/main/java/.../controller/{Resource}Controller.java`**
   - `@RestController`, `@RequestMapping("/api/{resources}")`
   - CRUD endpoints: GET all, GET by ID, POST, PUT, DELETE
   - Use `@Valid` on request bodies
   - Return proper HTTP status codes (`200`, `201`, `404`, `400`)
   - `@Operation` annotations for OpenAPI/Swagger docs

2. **`backend/src/main/java/.../service/{Resource}Service.java`**
   - `@Service` with business logic
   - Inject repository via constructor (not `@Autowired` field injection)
   - Throw domain exceptions for not-found cases

3. **`backend/src/main/java/.../repository/{Resource}Repository.java`**
   - `@Repository` extending `JpaRepository<{Resource}, Long>`

4. **`backend/src/main/java/.../dto/{Resource}Request.java`** and **`{Resource}Response.java`**
   - Request: validation annotations (`@NotBlank`, `@Min`, etc.)
   - Response: clean response shape (no JPA internals exposed)

5. **`backend/src/test/java/.../controller/{Resource}ControllerTest.java`**
   - `@WebMvcTest` with MockMvc
   - Test happy path and edge cases (404, bad input)

## Domain Context

This is an ice cream pre-order system. Key entities:
- `Order` (orderId, customerName, flavor, toppings, size, pickupTime, isCompleted, estimatedPrepTime)
- `Flavor` (name, price, isAvailable)
- `Size` (name, priceMultiplier — Small=1.0, Medium=1.25, Large=1.5)
- `Topping` (name, price, isAvailable)
- Pricing: `(flavorPrice + sum(toppingPrices)) × size.priceMultiplier`

## Conventions
- Use `record` DTOs where possible (Java 17+)
- Constructor injection only
- `ResponseEntity<T>` return types
- Jackson for JSON (already in Spring Boot starter)
