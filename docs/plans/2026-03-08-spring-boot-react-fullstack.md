# Spring Boot + React Full-Stack Ice Cream Shop Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Transform the legacy Java desktop app into a production-grade Spring Boot REST API + stunning React frontend with real-time WebSocket updates.

**Architecture:** Spring Boot 3.4.x backend in `backend/` directory with JPA/H2, REST controllers, and STOMP WebSocket. React 19 + TypeScript frontend in existing `frontend/` directory with Tailwind v4, React Query, Framer Motion, and STOMP client.

**Tech Stack:** Java 21, Spring Boot 3.4.x, H2 (in-memory), JPA, STOMP WebSocket, React 19, TypeScript strict, Tailwind v4 (Vite plugin), @tanstack/react-query, framer-motion, @stomp/stompjs, react-router-dom v6, axios

**Key domain facts:**
- Menu: 5 flavors (Vanilla $3.50, Chocolate $4.00, Strawberry $3.75, Mint Choc Chip $4.25, Cookie Dough $4.50), 5 toppings (Sprinkles $0.50, Marshmallow $1.00, Choc Drizzle $0.75, Berries $0.25, Waffle $0.50), 3 sizes (Small ×1.0, Medium ×1.25, Large ×1.5)
- Pricing: `(flavorPrice + sum(toppingPrices)) × size.priceMultiplier`
- Backend runs on port 8080, frontend on port 5173

---

## Task 1: Spring Boot Project Scaffold

**Files:**
- Create: `backend/pom.xml`
- Create: `backend/src/main/java/com/icecreamshop/IceCreamShopApplication.java`
- Create: `backend/src/main/resources/application.properties`
- Create: `backend/src/test/java/com/icecreamshop/IceCreamShopApplicationTests.java`

**Step 1: Create directory structure**

```bash
mkdir -p backend/src/main/java/com/icecreamshop/{controller,service,repository,model/entity,dto,websocket,config,exception}
mkdir -p backend/src/main/resources
mkdir -p backend/src/test/java/com/icecreamshop
```

**Step 2: Create `backend/pom.xml`**

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.4.3</version>
        <relativePath/>
    </parent>

    <groupId>com.icecreamshop</groupId>
    <artifactId>icecream-shop</artifactId>
    <version>0.0.1-SNAPSHOT</version>
    <name>icecream-shop</name>

    <properties>
        <java.version>21</java.version>
    </properties>

    <dependencies>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-data-jpa</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-websocket</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-validation</artifactId>
        </dependency>
        <dependency>
            <groupId>org.springdoc</groupId>
            <artifactId>springdoc-openapi-starter-webmvc-ui</artifactId>
            <version>2.8.5</version>
        </dependency>
        <dependency>
            <groupId>com.h2database</groupId>
            <artifactId>h2</artifactId>
            <scope>runtime</scope>
        </dependency>
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
```

**Step 3: Create main application class `backend/src/main/java/com/icecreamshop/IceCreamShopApplication.java`**

```java
package com.icecreamshop;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class IceCreamShopApplication {
    public static void main(String[] args) {
        SpringApplication.run(IceCreamShopApplication.class, args);
    }
}
```

**Step 4: Create `backend/src/main/resources/application.properties`**

```properties
spring.application.name=icecream-shop
server.port=8080

# H2 in-memory database
spring.datasource.url=jdbc:h2:mem:icecreamdb;DB_CLOSE_DELAY=-1;DB_CLOSE_ON_EXIT=FALSE
spring.datasource.driver-class-name=org.h2.Driver
spring.datasource.username=sa
spring.datasource.password=
spring.jpa.database-platform=org.hibernate.dialect.H2Dialect
spring.jpa.hibernate.ddl-auto=create-drop
spring.h2.console.enabled=true

# OpenAPI
springdoc.swagger-ui.path=/swagger-ui.html
springdoc.api-docs.path=/api-docs
```

**Step 5: Create smoke test `backend/src/test/java/com/icecreamshop/IceCreamShopApplicationTests.java`**

```java
package com.icecreamshop;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class IceCreamShopApplicationTests {
    @Test
    void contextLoads() {}
}
```

**Step 6: Verify it compiles**

```bash
cd backend && mvn compile -q
```
Expected: BUILD SUCCESS (no output)

**Step 7: Commit**

```bash
git add backend/
git commit -m "feat: scaffold Spring Boot 3.4 project with Maven"
```

---

## Task 2: JPA Entities

**Files:**
- Create: `backend/src/main/java/com/icecreamshop/model/entity/FlavorEntity.java`
- Create: `backend/src/main/java/com/icecreamshop/model/entity/ToppingEntity.java`
- Create: `backend/src/main/java/com/icecreamshop/model/entity/SizeEntity.java`
- Create: `backend/src/main/java/com/icecreamshop/model/entity/OrderEntity.java`
- Create: `backend/src/test/java/com/icecreamshop/model/entity/OrderEntityTest.java`

**Step 1: Write failing entity persistence test**

```java
// backend/src/test/java/com/icecreamshop/model/entity/OrderEntityTest.java
package com.icecreamshop.model.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class OrderEntityTest {

    @Autowired
    private TestEntityManager em;

    @Test
    void orderPersistsWithFlavorSizeAndToppings() {
        FlavorEntity flavor = new FlavorEntity(null, "Vanilla", 3.50, true);
        SizeEntity size = new SizeEntity(null, "Small", 1.0);
        ToppingEntity topping = new ToppingEntity(null, "Sprinkles", 0.50, true);

        em.persist(flavor);
        em.persist(size);
        em.persist(topping);

        OrderEntity order = new OrderEntity();
        order.setCustomerName("Alice");
        order.setFlavor(flavor);
        order.setSize(size);
        order.setToppings(List.of(topping));
        order.setPickupTime("3:00 PM");
        order.setEstimatedPrepTime(7);
        order.setCompleted(false);

        OrderEntity saved = em.persistAndFlush(order);
        em.clear();

        OrderEntity found = em.find(OrderEntity.class, saved.getId());
        assertThat(found.getCustomerName()).isEqualTo("Alice");
        assertThat(found.getFlavor().getName()).isEqualTo("Vanilla");
        assertThat(found.getToppings()).hasSize(1);
    }

    @Test
    void totalPriceCalculatedCorrectly() {
        FlavorEntity flavor = new FlavorEntity(null, "Chocolate", 4.00, true);
        SizeEntity size = new SizeEntity(null, "Large", 1.5);
        ToppingEntity t1 = new ToppingEntity(null, "Sprinkles", 0.50, true);
        ToppingEntity t2 = new ToppingEntity(null, "Berries", 0.25, true);

        em.persist(flavor);
        em.persist(size);
        em.persist(t1);
        em.persist(t2);

        OrderEntity order = new OrderEntity();
        order.setCustomerName("Bob");
        order.setFlavor(flavor);
        order.setSize(size);
        order.setToppings(List.of(t1, t2));
        order.setPickupTime("4:00 PM");
        order.setEstimatedPrepTime(9);
        order.setCompleted(false);

        // (4.00 + 0.50 + 0.25) * 1.5 = 7.125
        assertThat(order.getTotalPrice()).isEqualTo((4.00 + 0.50 + 0.25) * 1.5);
    }
}
```

**Step 2: Run test to verify it fails**

```bash
cd backend && mvn test -pl . -Dtest=OrderEntityTest -q 2>&1 | tail -5
```
Expected: FAIL — entities not found

**Step 3: Create `FlavorEntity.java`**

```java
package com.icecreamshop.model.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "flavors")
public class FlavorEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private double price;

    @Column(nullable = false)
    private boolean available;

    public FlavorEntity() {}

    public FlavorEntity(Long id, String name, double price, boolean available) {
        this.id = id;
        this.name = name;
        this.price = price;
        this.available = available;
    }

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
}
```

**Step 4: Create `ToppingEntity.java`** (same pattern as FlavorEntity — name, price, available fields)

```java
package com.icecreamshop.model.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "toppings")
public class ToppingEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private double price;
    private boolean available;

    public ToppingEntity() {}

    public ToppingEntity(Long id, String name, double price, boolean available) {
        this.id = id; this.name = name; this.price = price; this.available = available;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public double getPrice() { return price; }
    public void setPrice(double price) { this.price = price; }
    public boolean isAvailable() { return available; }
    public void setAvailable(boolean available) { this.available = available; }
}
```

**Step 5: Create `SizeEntity.java`**

```java
package com.icecreamshop.model.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "sizes")
public class SizeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
    private double priceMultiplier;

    public SizeEntity() {}

    public SizeEntity(Long id, String name, double priceMultiplier) {
        this.id = id; this.name = name; this.priceMultiplier = priceMultiplier;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public double getPriceMultiplier() { return priceMultiplier; }
    public void setPriceMultiplier(double priceMultiplier) { this.priceMultiplier = priceMultiplier; }
}
```

**Step 6: Create `OrderEntity.java`**

```java
package com.icecreamshop.model.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class OrderEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String customerName;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "flavor_id", nullable = false)
    private FlavorEntity flavor;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "order_toppings",
        joinColumns = @JoinColumn(name = "order_id"),
        inverseJoinColumns = @JoinColumn(name = "topping_id")
    )
    private List<ToppingEntity> toppings = new ArrayList<>();

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "size_id", nullable = false)
    private SizeEntity size;

    @Column(nullable = false)
    private String pickupTime;

    private boolean completed;
    private int estimatedPrepTime;

    @Column(nullable = false)
    private LocalDateTime placedAt = LocalDateTime.now();

    public double getTotalPrice() {
        double toppingTotal = toppings.stream().mapToDouble(ToppingEntity::getPrice).sum();
        return (flavor.getPrice() + toppingTotal) * size.getPriceMultiplier();
    }

    // getters and setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public FlavorEntity getFlavor() { return flavor; }
    public void setFlavor(FlavorEntity flavor) { this.flavor = flavor; }
    public List<ToppingEntity> getToppings() { return toppings; }
    public void setToppings(List<ToppingEntity> toppings) { this.toppings = toppings; }
    public SizeEntity getSize() { return size; }
    public void setSize(SizeEntity size) { this.size = size; }
    public String getPickupTime() { return pickupTime; }
    public void setPickupTime(String pickupTime) { this.pickupTime = pickupTime; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public int getEstimatedPrepTime() { return estimatedPrepTime; }
    public void setEstimatedPrepTime(int estimatedPrepTime) { this.estimatedPrepTime = estimatedPrepTime; }
    public LocalDateTime getPlacedAt() { return placedAt; }
    public void setPlacedAt(LocalDateTime placedAt) { this.placedAt = placedAt; }
}
```

**Step 7: Run test to verify it passes**

```bash
cd backend && mvn test -Dtest=OrderEntityTest -q 2>&1 | tail -3
```
Expected: `Tests run: 2, Failures: 0, Errors: 0`

**Step 8: Commit**

```bash
git add backend/src/
git commit -m "feat: add JPA entities for Flavor, Topping, Size, Order"
```

---

## Task 3: JPA Repositories

**Files:**
- Create: `backend/src/main/java/com/icecreamshop/repository/FlavorRepository.java`
- Create: `backend/src/main/java/com/icecreamshop/repository/ToppingRepository.java`
- Create: `backend/src/main/java/com/icecreamshop/repository/SizeRepository.java`
- Create: `backend/src/main/java/com/icecreamshop/repository/OrderRepository.java`
- Create: `backend/src/test/java/com/icecreamshop/repository/OrderRepositoryTest.java`

**Step 1: Write failing repository test**

```java
// backend/src/test/java/com/icecreamshop/repository/OrderRepositoryTest.java
package com.icecreamshop.repository;

import com.icecreamshop.model.entity.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class OrderRepositoryTest {

    @Autowired OrderRepository orderRepository;
    @Autowired FlavorRepository flavorRepository;
    @Autowired SizeRepository sizeRepository;
    @Autowired ToppingRepository toppingRepository;

    private OrderEntity createOrder(boolean completed) {
        FlavorEntity flavor = flavorRepository.save(new FlavorEntity(null, "Vanilla", 3.50, true));
        SizeEntity size = sizeRepository.save(new SizeEntity(null, "Small", 1.0));
        OrderEntity order = new OrderEntity();
        order.setCustomerName("Test User");
        order.setFlavor(flavor);
        order.setSize(size);
        order.setPickupTime("3:00 PM");
        order.setEstimatedPrepTime(5);
        order.setCompleted(completed);
        return orderRepository.save(order);
    }

    @Test
    void findByCompleted_returnsOnlyMatchingOrders() {
        createOrder(false);
        createOrder(false);
        createOrder(true);

        List<OrderEntity> pending = orderRepository.findByCompleted(false);
        List<OrderEntity> completed = orderRepository.findByCompleted(true);

        assertThat(pending).hasSize(2);
        assertThat(completed).hasSize(1);
    }

    @Test
    void countByCompleted_returnsCorrectCount() {
        createOrder(false);
        createOrder(true);

        assertThat(orderRepository.countByCompleted(false)).isEqualTo(1);
        assertThat(orderRepository.countByCompleted(true)).isEqualTo(1);
    }
}
```

**Step 2: Run to confirm failure**

```bash
cd backend && mvn test -Dtest=OrderRepositoryTest -q 2>&1 | tail -5
```
Expected: FAIL — repositories not found

**Step 3: Create all four repositories**

```java
// FlavorRepository.java
package com.icecreamshop.repository;
import com.icecreamshop.model.entity.FlavorEntity;
import org.springframework.data.jpa.repository.JpaRepository;
public interface FlavorRepository extends JpaRepository<FlavorEntity, Long> {}

// ToppingRepository.java
package com.icecreamshop.repository;
import com.icecreamshop.model.entity.ToppingEntity;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ToppingRepository extends JpaRepository<ToppingEntity, Long> {}

// SizeRepository.java
package com.icecreamshop.repository;
import com.icecreamshop.model.entity.SizeEntity;
import org.springframework.data.jpa.repository.JpaRepository;
public interface SizeRepository extends JpaRepository<SizeEntity, Long> {}

// OrderRepository.java
package com.icecreamshop.repository;
import com.icecreamshop.model.entity.OrderEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface OrderRepository extends JpaRepository<OrderEntity, Long> {
    List<OrderEntity> findByCompleted(boolean completed);
    long countByCompleted(boolean completed);
}
```

**Step 4: Run to confirm pass**

```bash
cd backend && mvn test -Dtest=OrderRepositoryTest -q 2>&1 | tail -3
```
Expected: `Tests run: 2, Failures: 0, Errors: 0`

**Step 5: Commit**

```bash
git add backend/src/
git commit -m "feat: add JPA repositories with findByCompleted query"
```

---

## Task 4: DTOs and Exception Types

**Files:**
- Create: `backend/src/main/java/com/icecreamshop/dto/FlavorResponse.java`
- Create: `backend/src/main/java/com/icecreamshop/dto/ToppingResponse.java`
- Create: `backend/src/main/java/com/icecreamshop/dto/SizeResponse.java`
- Create: `backend/src/main/java/com/icecreamshop/dto/OrderResponse.java`
- Create: `backend/src/main/java/com/icecreamshop/dto/PlaceOrderRequest.java`
- Create: `backend/src/main/java/com/icecreamshop/dto/QueueStatusResponse.java`
- Create: `backend/src/main/java/com/icecreamshop/dto/OrderStatusUpdate.java`
- Create: `backend/src/main/java/com/icecreamshop/exception/OrderNotFoundException.java`
- Create: `backend/src/main/java/com/icecreamshop/exception/MenuItemNotFoundException.java`
- Create: `backend/src/main/java/com/icecreamshop/exception/ErrorResponse.java`

**Step 1: Create all DTOs (pure data — no tests needed)**

```java
// FlavorResponse.java
package com.icecreamshop.dto;
import com.icecreamshop.model.entity.FlavorEntity;
public record FlavorResponse(Long id, String name, double price, boolean available) {
    public static FlavorResponse from(FlavorEntity e) {
        return new FlavorResponse(e.getId(), e.getName(), e.getPrice(), e.isAvailable());
    }
}

// ToppingResponse.java
package com.icecreamshop.dto;
import com.icecreamshop.model.entity.ToppingEntity;
public record ToppingResponse(Long id, String name, double price, boolean available) {
    public static ToppingResponse from(ToppingEntity e) {
        return new ToppingResponse(e.getId(), e.getName(), e.getPrice(), e.isAvailable());
    }
}

// SizeResponse.java
package com.icecreamshop.dto;
import com.icecreamshop.model.entity.SizeEntity;
public record SizeResponse(Long id, String name, double priceMultiplier) {
    public static SizeResponse from(SizeEntity e) {
        return new SizeResponse(e.getId(), e.getName(), e.getPriceMultiplier());
    }
}

// OrderResponse.java
package com.icecreamshop.dto;
import com.icecreamshop.model.entity.OrderEntity;
import java.time.LocalDateTime;
import java.util.List;
public record OrderResponse(
    Long id,
    String customerName,
    FlavorResponse flavor,
    SizeResponse size,
    List<ToppingResponse> toppings,
    String pickupTime,
    boolean completed,
    int estimatedPrepTime,
    double totalPrice,
    LocalDateTime placedAt
) {
    public static OrderResponse from(OrderEntity e) {
        return new OrderResponse(
            e.getId(),
            e.getCustomerName(),
            FlavorResponse.from(e.getFlavor()),
            SizeResponse.from(e.getSize()),
            e.getToppings().stream().map(ToppingResponse::from).toList(),
            e.getPickupTime(),
            e.isCompleted(),
            e.getEstimatedPrepTime(),
            e.getTotalPrice(),
            e.getPlacedAt()
        );
    }
}

// PlaceOrderRequest.java
package com.icecreamshop.dto;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;
public record PlaceOrderRequest(
    @NotBlank(message = "Customer name is required") String customerName,
    @NotNull(message = "Flavor is required") Long flavorId,
    @NotNull(message = "Size is required") Long sizeId,
    List<Long> toppingIds,
    @NotBlank(message = "Pickup time is required") String pickupTime
) {}

// QueueStatusResponse.java
package com.icecreamshop.dto;
public record QueueStatusResponse(
    long pendingCount,
    long completedToday,
    int nextOrderPrepTime
) {}

// OrderStatusUpdate.java  (WebSocket broadcast payload)
package com.icecreamshop.dto;
public record OrderStatusUpdate(String event, OrderResponse order) {
    public static OrderStatusUpdate placed(OrderResponse order) { return new OrderStatusUpdate("PLACED", order); }
    public static OrderStatusUpdate completed(OrderResponse order) { return new OrderStatusUpdate("COMPLETED", order); }
    public static OrderStatusUpdate cancelled(Long id) { return new OrderStatusUpdate("CANCELLED", new OrderResponse(id, null, null, null, null, null, false, 0, 0, null)); }
}
```

**Step 2: Create exception types**

```java
// OrderNotFoundException.java
package com.icecreamshop.exception;
public class OrderNotFoundException extends RuntimeException {
    public OrderNotFoundException(Long id) {
        super("Order not found: " + id);
    }
}

// MenuItemNotFoundException.java
package com.icecreamshop.exception;
public class MenuItemNotFoundException extends RuntimeException {
    public MenuItemNotFoundException(String type, Long id) {
        super(type + " not found: " + id);
    }
}

// ErrorResponse.java
package com.icecreamshop.exception;
import java.time.LocalDateTime;
public record ErrorResponse(int status, String message, LocalDateTime timestamp) {
    public ErrorResponse(int status, String message) {
        this(status, message, LocalDateTime.now());
    }
}
```

**Step 3: Verify compilation**

```bash
cd backend && mvn compile -q
```
Expected: BUILD SUCCESS

**Step 4: Commit**

```bash
git add backend/src/
git commit -m "feat: add DTOs (Java records) and exception types"
```

---

## Task 5: Global Exception Handler

**Files:**
- Create: `backend/src/main/java/com/icecreamshop/exception/GlobalExceptionHandler.java`
- Create: `backend/src/test/java/com/icecreamshop/exception/GlobalExceptionHandlerTest.java`

**Step 1: Write failing test**

```java
// backend/src/test/java/com/icecreamshop/exception/GlobalExceptionHandlerTest.java
package com.icecreamshop.exception;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(GlobalExceptionHandlerTest.TestController.class)
@Import(GlobalExceptionHandler.class)
class GlobalExceptionHandlerTest {

    @Autowired MockMvc mockMvc;

    @RestController
    static class TestController {
        @GetMapping("/test/not-found")
        void notFound() { throw new OrderNotFoundException(99L); }

        @GetMapping("/test/menu-not-found")
        void menuNotFound() { throw new MenuItemNotFoundException("Flavor", 99L); }
    }

    @Test
    void orderNotFoundException_returns404() throws Exception {
        mockMvc.perform(get("/test/not-found"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.status").value(404))
            .andExpect(jsonPath("$.message").value("Order not found: 99"));
    }

    @Test
    void menuItemNotFoundException_returns404() throws Exception {
        mockMvc.perform(get("/test/menu-not-found"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.message").value("Flavor not found: 99"));
    }
}
```

**Step 2: Run to confirm failure**

```bash
cd backend && mvn test -Dtest=GlobalExceptionHandlerTest -q 2>&1 | tail -5
```

**Step 3: Implement `GlobalExceptionHandler.java`**

```java
package com.icecreamshop.exception;

import org.springframework.http.HttpStatus;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.util.stream.Collectors;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(OrderNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ErrorResponse handleOrderNotFound(OrderNotFoundException ex) {
        return new ErrorResponse(404, ex.getMessage());
    }

    @ExceptionHandler(MenuItemNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public ErrorResponse handleMenuItemNotFound(MenuItemNotFoundException ex) {
        return new ErrorResponse(404, ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public ErrorResponse handleValidation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
            .map(FieldError::getDefaultMessage)
            .collect(Collectors.joining(", "));
        return new ErrorResponse(400, message);
    }

    @ExceptionHandler(Exception.class)
    @ResponseStatus(HttpStatus.INTERNAL_SERVER_ERROR)
    public ErrorResponse handleGeneral(Exception ex) {
        return new ErrorResponse(500, "An unexpected error occurred");
    }
}
```

**Step 4: Run to confirm pass**

```bash
cd backend && mvn test -Dtest=GlobalExceptionHandlerTest -q 2>&1 | tail -3
```
Expected: `Tests run: 2, Failures: 0, Errors: 0`

**Step 5: Commit**

```bash
git add backend/src/
git commit -m "feat: add global exception handler with proper HTTP status mapping"
```

---

## Task 6: MenuService + DataInitializer

**Files:**
- Create: `backend/src/main/java/com/icecreamshop/service/MenuService.java`
- Create: `backend/src/main/java/com/icecreamshop/config/DataInitializer.java`
- Create: `backend/src/test/java/com/icecreamshop/service/MenuServiceTest.java`

**Step 1: Write failing test**

```java
// backend/src/test/java/com/icecreamshop/service/MenuServiceTest.java
package com.icecreamshop.service;

import com.icecreamshop.dto.*;
import com.icecreamshop.model.entity.*;
import com.icecreamshop.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MenuServiceTest {

    @Mock FlavorRepository flavorRepository;
    @Mock ToppingRepository toppingRepository;
    @Mock SizeRepository sizeRepository;
    @InjectMocks MenuService menuService;

    @Test
    void getFlavors_returnsMappedResponses() {
        when(flavorRepository.findAll()).thenReturn(List.of(
            new FlavorEntity(1L, "Vanilla", 3.50, true),
            new FlavorEntity(2L, "Chocolate", 4.00, true)
        ));

        List<FlavorResponse> result = menuService.getFlavors();

        assertThat(result).hasSize(2);
        assertThat(result.get(0).name()).isEqualTo("Vanilla");
        assertThat(result.get(0).price()).isEqualTo(3.50);
    }

    @Test
    void getToppings_returnsMappedResponses() {
        when(toppingRepository.findAll()).thenReturn(List.of(
            new ToppingEntity(1L, "Sprinkles", 0.50, true)
        ));

        List<ToppingResponse> result = menuService.getToppings();
        assertThat(result).hasSize(1);
        assertThat(result.get(0).name()).isEqualTo("Sprinkles");
    }

    @Test
    void getSizes_returnsMappedResponses() {
        when(sizeRepository.findAll()).thenReturn(List.of(
            new SizeEntity(1L, "Small", 1.0),
            new SizeEntity(2L, "Large", 1.5)
        ));

        List<SizeResponse> result = menuService.getSizes();
        assertThat(result).hasSize(2);
        assertThat(result.get(1).priceMultiplier()).isEqualTo(1.5);
    }
}
```

**Step 2: Run to confirm failure**

```bash
cd backend && mvn test -Dtest=MenuServiceTest -q 2>&1 | tail -5
```

**Step 3: Implement `MenuService.java`**

```java
package com.icecreamshop.service;

import com.icecreamshop.dto.*;
import com.icecreamshop.repository.*;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class MenuService {

    private final FlavorRepository flavorRepository;
    private final ToppingRepository toppingRepository;
    private final SizeRepository sizeRepository;

    public MenuService(FlavorRepository flavorRepository,
                       ToppingRepository toppingRepository,
                       SizeRepository sizeRepository) {
        this.flavorRepository = flavorRepository;
        this.toppingRepository = toppingRepository;
        this.sizeRepository = sizeRepository;
    }

    public List<FlavorResponse> getFlavors() {
        return flavorRepository.findAll().stream().map(FlavorResponse::from).toList();
    }

    public List<ToppingResponse> getToppings() {
        return toppingRepository.findAll().stream().map(ToppingResponse::from).toList();
    }

    public List<SizeResponse> getSizes() {
        return sizeRepository.findAll().stream().map(SizeResponse::from).toList();
    }
}
```

**Step 4: Implement `DataInitializer.java`**

```java
package com.icecreamshop.config;

import com.icecreamshop.model.entity.*;
import com.icecreamshop.repository.*;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements ApplicationRunner {

    private final FlavorRepository flavorRepository;
    private final ToppingRepository toppingRepository;
    private final SizeRepository sizeRepository;

    public DataInitializer(FlavorRepository flavorRepository,
                           ToppingRepository toppingRepository,
                           SizeRepository sizeRepository) {
        this.flavorRepository = flavorRepository;
        this.toppingRepository = toppingRepository;
        this.sizeRepository = sizeRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (flavorRepository.count() > 0) return; // already seeded

        flavorRepository.saveAll(java.util.List.of(
            new FlavorEntity(null, "Vanilla", 3.50, true),
            new FlavorEntity(null, "Chocolate", 4.00, true),
            new FlavorEntity(null, "Strawberry", 3.75, true),
            new FlavorEntity(null, "Mint Chocolate Chip", 4.25, true),
            new FlavorEntity(null, "Cookie Dough", 4.50, true)
        ));

        toppingRepository.saveAll(java.util.List.of(
            new ToppingEntity(null, "Sprinkles", 0.50, true),
            new ToppingEntity(null, "Marshmallow", 1.00, true),
            new ToppingEntity(null, "Chocolate Drizzle", 0.75, true),
            new ToppingEntity(null, "Berries", 0.25, true),
            new ToppingEntity(null, "Waffle", 0.50, true)
        ));

        sizeRepository.saveAll(java.util.List.of(
            new SizeEntity(null, "Small", 1.0),
            new SizeEntity(null, "Medium", 1.25),
            new SizeEntity(null, "Large", 1.5)
        ));
    }
}
```

**Step 5: Run to confirm MenuService tests pass**

```bash
cd backend && mvn test -Dtest=MenuServiceTest -q 2>&1 | tail -3
```
Expected: `Tests run: 3, Failures: 0, Errors: 0`

**Step 6: Commit**

```bash
git add backend/src/
git commit -m "feat: add MenuService and DataInitializer with full menu seed"
```

---

## Task 7: OrderService

**Files:**
- Create: `backend/src/main/java/com/icecreamshop/service/OrderService.java`
- Create: `backend/src/test/java/com/icecreamshop/service/OrderServiceTest.java`

**Step 1: Write failing test**

```java
// backend/src/test/java/com/icecreamshop/service/OrderServiceTest.java
package com.icecreamshop.service;

import com.icecreamshop.dto.*;
import com.icecreamshop.exception.*;
import com.icecreamshop.model.entity.*;
import com.icecreamshop.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock OrderRepository orderRepository;
    @Mock FlavorRepository flavorRepository;
    @Mock ToppingRepository toppingRepository;
    @Mock SizeRepository sizeRepository;
    @Mock SimpMessagingTemplate messagingTemplate;
    @InjectMocks OrderService orderService;

    private FlavorEntity vanilla() { return new FlavorEntity(1L, "Vanilla", 3.50, true); }
    private SizeEntity small() { return new SizeEntity(1L, "Small", 1.0); }

    @Test
    void placeOrder_createsAndBroadcastsOrder() {
        PlaceOrderRequest req = new PlaceOrderRequest("Alice", 1L, 1L, List.of(), "3:00 PM");
        FlavorEntity flavor = vanilla();
        SizeEntity size = small();

        when(flavorRepository.findById(1L)).thenReturn(Optional.of(flavor));
        when(sizeRepository.findById(1L)).thenReturn(Optional.of(size));
        when(toppingRepository.findAllById(List.of())).thenReturn(List.of());

        OrderEntity saved = new OrderEntity();
        saved.setId(1L);
        saved.setCustomerName("Alice");
        saved.setFlavor(flavor);
        saved.setSize(size);
        saved.setToppings(List.of());
        saved.setPickupTime("3:00 PM");
        saved.setEstimatedPrepTime(5);
        when(orderRepository.save(any())).thenReturn(saved);

        OrderResponse result = orderService.placeOrder(req);

        assertThat(result.customerName()).isEqualTo("Alice");
        verify(messagingTemplate).convertAndSend(eq("/topic/orders"), any(OrderStatusUpdate.class));
    }

    @Test
    void placeOrder_withUnknownFlavor_throwsMenuItemNotFoundException() {
        PlaceOrderRequest req = new PlaceOrderRequest("Alice", 99L, 1L, List.of(), "3:00 PM");
        when(flavorRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.placeOrder(req))
            .isInstanceOf(MenuItemNotFoundException.class);
    }

    @Test
    void completeOrder_marksCompletedAndBroadcasts() {
        FlavorEntity flavor = vanilla();
        SizeEntity size = small();
        OrderEntity order = new OrderEntity();
        order.setId(1L);
        order.setFlavor(flavor);
        order.setSize(size);
        order.setToppings(List.of());
        order.setCustomerName("Bob");
        order.setPickupTime("4:00 PM");
        order.setCompleted(false);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any())).thenReturn(order);

        OrderResponse result = orderService.completeOrder(1L);

        assertThat(order.isCompleted()).isTrue();
        verify(messagingTemplate).convertAndSend(eq("/topic/orders"), any(OrderStatusUpdate.class));
    }

    @Test
    void completeOrder_withUnknownId_throwsOrderNotFoundException() {
        when(orderRepository.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> orderService.completeOrder(99L))
            .isInstanceOf(OrderNotFoundException.class);
    }

    @Test
    void cancelOrder_deletesAndBroadcasts() {
        when(orderRepository.existsById(1L)).thenReturn(true);

        orderService.cancelOrder(1L);

        verify(orderRepository).deleteById(1L);
        verify(messagingTemplate).convertAndSend(eq("/topic/orders"), any(OrderStatusUpdate.class));
    }

    @Test
    void getQueueStatus_returnsCorrectCounts() {
        when(orderRepository.countByCompleted(false)).thenReturn(3L);
        when(orderRepository.countByCompleted(true)).thenReturn(7L);
        when(orderRepository.findByCompleted(false)).thenReturn(List.of());

        QueueStatusResponse status = orderService.getQueueStatus();

        assertThat(status.pendingCount()).isEqualTo(3);
        assertThat(status.completedToday()).isEqualTo(7);
        assertThat(status.nextOrderPrepTime()).isEqualTo(0);
    }
}
```

**Step 2: Run to confirm failure**

```bash
cd backend && mvn test -Dtest=OrderServiceTest -q 2>&1 | tail -5
```

**Step 3: Implement `OrderService.java`**

```java
package com.icecreamshop.service;

import com.icecreamshop.dto.*;
import com.icecreamshop.exception.*;
import com.icecreamshop.model.entity.*;
import com.icecreamshop.repository.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final FlavorRepository flavorRepository;
    private final ToppingRepository toppingRepository;
    private final SizeRepository sizeRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public OrderService(OrderRepository orderRepository,
                        FlavorRepository flavorRepository,
                        ToppingRepository toppingRepository,
                        SizeRepository sizeRepository,
                        SimpMessagingTemplate messagingTemplate) {
        this.orderRepository = orderRepository;
        this.flavorRepository = flavorRepository;
        this.toppingRepository = toppingRepository;
        this.sizeRepository = sizeRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public List<OrderResponse> getOrders(Optional<Boolean> completed) {
        List<OrderEntity> orders = completed
            .map(orderRepository::findByCompleted)
            .orElseGet(orderRepository::findAll);
        return orders.stream().map(OrderResponse::from).toList();
    }

    public OrderResponse getOrder(Long id) {
        return orderRepository.findById(id)
            .map(OrderResponse::from)
            .orElseThrow(() -> new OrderNotFoundException(id));
    }

    public OrderResponse placeOrder(PlaceOrderRequest req) {
        FlavorEntity flavor = flavorRepository.findById(req.flavorId())
            .orElseThrow(() -> new MenuItemNotFoundException("Flavor", req.flavorId()));
        SizeEntity size = sizeRepository.findById(req.sizeId())
            .orElseThrow(() -> new MenuItemNotFoundException("Size", req.sizeId()));

        List<Long> toppingIds = req.toppingIds() != null ? req.toppingIds() : List.of();
        List<ToppingEntity> toppings = toppingRepository.findAllById(toppingIds);

        int prepTime = 5 + (toppings.size() * 2);

        OrderEntity order = new OrderEntity();
        order.setCustomerName(req.customerName());
        order.setFlavor(flavor);
        order.setSize(size);
        order.setToppings(toppings);
        order.setPickupTime(req.pickupTime());
        order.setEstimatedPrepTime(prepTime);
        order.setCompleted(false);

        OrderEntity saved = orderRepository.save(order);
        OrderResponse response = OrderResponse.from(saved);
        messagingTemplate.convertAndSend("/topic/orders", OrderStatusUpdate.placed(response));
        return response;
    }

    public OrderResponse completeOrder(Long id) {
        OrderEntity order = orderRepository.findById(id)
            .orElseThrow(() -> new OrderNotFoundException(id));
        order.setCompleted(true);
        OrderEntity saved = orderRepository.save(order);
        OrderResponse response = OrderResponse.from(saved);
        messagingTemplate.convertAndSend("/topic/orders", OrderStatusUpdate.completed(response));
        return response;
    }

    public void cancelOrder(Long id) {
        if (!orderRepository.existsById(id)) throw new OrderNotFoundException(id);
        orderRepository.deleteById(id);
        messagingTemplate.convertAndSend("/topic/orders", OrderStatusUpdate.cancelled(id));
    }

    public QueueStatusResponse getQueueStatus() {
        long pending = orderRepository.countByCompleted(false);
        long completed = orderRepository.countByCompleted(true);
        List<OrderEntity> pendingOrders = orderRepository.findByCompleted(false);
        int nextPrepTime = pendingOrders.isEmpty() ? 0 : pendingOrders.get(0).getEstimatedPrepTime();
        return new QueueStatusResponse(pending, completed, nextPrepTime);
    }
}
```

**Step 4: Run to confirm pass**

```bash
cd backend && mvn test -Dtest=OrderServiceTest -q 2>&1 | tail -3
```
Expected: `Tests run: 6, Failures: 0, Errors: 0`

**Step 5: Commit**

```bash
git add backend/src/
git commit -m "feat: implement OrderService with WebSocket broadcast on all state changes"
```

---

## Task 8: MenuController

**Files:**
- Create: `backend/src/main/java/com/icecreamshop/controller/MenuController.java`
- Create: `backend/src/test/java/com/icecreamshop/controller/MenuControllerTest.java`

**Step 1: Write failing test**

```java
// backend/src/test/java/com/icecreamshop/controller/MenuControllerTest.java
package com.icecreamshop.controller;

import com.icecreamshop.dto.*;
import com.icecreamshop.service.MenuService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(MenuController.class)
class MenuControllerTest {

    @Autowired MockMvc mockMvc;
    @MockitoBean MenuService menuService;

    @Test
    void getFlavors_returns200WithList() throws Exception {
        when(menuService.getFlavors()).thenReturn(List.of(
            new FlavorResponse(1L, "Vanilla", 3.50, true),
            new FlavorResponse(2L, "Chocolate", 4.00, true)
        ));

        mockMvc.perform(get("/api/menu/flavors"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(2))
            .andExpect(jsonPath("$[0].name").value("Vanilla"))
            .andExpect(jsonPath("$[0].price").value(3.50));
    }

    @Test
    void getToppings_returns200WithList() throws Exception {
        when(menuService.getToppings()).thenReturn(List.of(
            new ToppingResponse(1L, "Sprinkles", 0.50, true)
        ));

        mockMvc.perform(get("/api/menu/toppings"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].name").value("Sprinkles"));
    }

    @Test
    void getSizes_returns200WithList() throws Exception {
        when(menuService.getSizes()).thenReturn(List.of(
            new SizeResponse(1L, "Small", 1.0),
            new SizeResponse(2L, "Medium", 1.25),
            new SizeResponse(3L, "Large", 1.5)
        ));

        mockMvc.perform(get("/api/menu/sizes"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(3))
            .andExpect(jsonPath("$[2].priceMultiplier").value(1.5));
    }
}
```

**Step 2: Run to confirm failure**

```bash
cd backend && mvn test -Dtest=MenuControllerTest -q 2>&1 | tail -5
```

**Step 3: Implement `MenuController.java`**

```java
package com.icecreamshop.controller;

import com.icecreamshop.dto.*;
import com.icecreamshop.service.MenuService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menu")
@Tag(name = "Menu", description = "Retrieve available flavors, toppings, and sizes")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping("/flavors")
    @Operation(summary = "List all available flavors")
    public List<FlavorResponse> getFlavors() {
        return menuService.getFlavors();
    }

    @GetMapping("/toppings")
    @Operation(summary = "List all available toppings")
    public List<ToppingResponse> getToppings() {
        return menuService.getToppings();
    }

    @GetMapping("/sizes")
    @Operation(summary = "List all available sizes")
    public List<SizeResponse> getSizes() {
        return menuService.getSizes();
    }
}
```

**Step 4: Run to confirm pass**

```bash
cd backend && mvn test -Dtest=MenuControllerTest -q 2>&1 | tail -3
```
Expected: `Tests run: 3, Failures: 0, Errors: 0`

**Step 5: Commit**

```bash
git add backend/src/
git commit -m "feat: add MenuController with GET /api/menu/flavors|toppings|sizes"
```

---

## Task 9: OrderController

**Files:**
- Create: `backend/src/main/java/com/icecreamshop/controller/OrderController.java`
- Create: `backend/src/test/java/com/icecreamshop/controller/OrderControllerTest.java`

**Step 1: Write failing test**

```java
// backend/src/test/java/com/icecreamshop/controller/OrderControllerTest.java
package com.icecreamshop.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.icecreamshop.dto.*;
import com.icecreamshop.service.OrderService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(OrderController.class)
class OrderControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockitoBean OrderService orderService;

    private OrderResponse sampleOrder() {
        return new OrderResponse(
            1L, "Alice",
            new FlavorResponse(1L, "Vanilla", 3.50, true),
            new SizeResponse(1L, "Small", 1.0),
            List.of(),
            "3:00 PM", false, 5, 3.50, LocalDateTime.now()
        );
    }

    @Test
    void getOrders_returns200WithList() throws Exception {
        when(orderService.getOrders(Optional.empty())).thenReturn(List.of(sampleOrder()));

        mockMvc.perform(get("/api/orders"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].customerName").value("Alice"));
    }

    @Test
    void getOrder_returns200() throws Exception {
        when(orderService.getOrder(1L)).thenReturn(sampleOrder());

        mockMvc.perform(get("/api/orders/1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void placeOrder_returns201WithOrder() throws Exception {
        PlaceOrderRequest req = new PlaceOrderRequest("Alice", 1L, 1L, List.of(), "3:00 PM");
        when(orderService.placeOrder(any())).thenReturn(sampleOrder());

        mockMvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.customerName").value("Alice"));
    }

    @Test
    void placeOrder_withMissingName_returns400() throws Exception {
        PlaceOrderRequest req = new PlaceOrderRequest("", 1L, 1L, List.of(), "3:00 PM");

        mockMvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isBadRequest());
    }

    @Test
    void completeOrder_returns200() throws Exception {
        when(orderService.completeOrder(1L)).thenReturn(sampleOrder());

        mockMvc.perform(put("/api/orders/1/complete"))
            .andExpect(status().isOk());
    }

    @Test
    void cancelOrder_returns204() throws Exception {
        doNothing().when(orderService).cancelOrder(1L);

        mockMvc.perform(delete("/api/orders/1"))
            .andExpect(status().isNoContent());
    }

    @Test
    void getQueueStatus_returns200() throws Exception {
        when(orderService.getQueueStatus()).thenReturn(new QueueStatusResponse(3L, 7L, 5));

        mockMvc.perform(get("/api/orders/queue/status"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.pendingCount").value(3))
            .andExpect(jsonPath("$.completedToday").value(7));
    }
}
```

**Step 2: Run to confirm failure**

```bash
cd backend && mvn test -Dtest=OrderControllerTest -q 2>&1 | tail -5
```

**Step 3: Implement `OrderController.java`**

```java
package com.icecreamshop.controller;

import com.icecreamshop.dto.*;
import com.icecreamshop.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/orders")
@Tag(name = "Orders", description = "Place and manage ice cream orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    @Operation(summary = "List orders, optionally filtered by status")
    public List<OrderResponse> getOrders(
            @RequestParam(required = false) Boolean completed) {
        return orderService.getOrders(Optional.ofNullable(completed));
    }

    @GetMapping("/queue/status")
    @Operation(summary = "Get queue statistics")
    public QueueStatusResponse getQueueStatus() {
        return orderService.getQueueStatus();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a single order by ID")
    public OrderResponse getOrder(@PathVariable Long id) {
        return orderService.getOrder(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Place a new order")
    public OrderResponse placeOrder(@Valid @RequestBody PlaceOrderRequest request) {
        return orderService.placeOrder(request);
    }

    @PutMapping("/{id}/complete")
    @Operation(summary = "Mark an order as completed")
    public OrderResponse completeOrder(@PathVariable Long id) {
        return orderService.completeOrder(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Cancel and remove an order")
    public void cancelOrder(@PathVariable Long id) {
        orderService.cancelOrder(id);
    }
}
```

**Step 4: Run to confirm pass**

```bash
cd backend && mvn test -Dtest=OrderControllerTest -q 2>&1 | tail -3
```
Expected: `Tests run: 7, Failures: 0, Errors: 0`

**Step 5: Commit**

```bash
git add backend/src/
git commit -m "feat: add OrderController with full CRUD + queue status endpoints"
```

---

## Task 10: WebSocket + CORS + OpenAPI Config

**Files:**
- Create: `backend/src/main/java/com/icecreamshop/config/WebSocketConfig.java`
- Create: `backend/src/main/java/com/icecreamshop/config/CorsConfig.java`
- Create: `backend/src/main/java/com/icecreamshop/config/OpenApiConfig.java`

**Step 1: Create `WebSocketConfig.java`**

```java
package com.icecreamshop.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocketMessageBroker
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    @Override
    public void configureMessageBroker(MessageBrokerRegistry config) {
        config.enableSimpleBroker("/topic");
        config.setApplicationDestinationPrefixes("/app");
    }

    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        registry.addEndpoint("/ws")
            .setAllowedOriginPatterns("http://localhost:5173", "http://localhost:4173")
            .withSockJS();
    }
}
```

**Step 2: Create `CorsConfig.java`**

```java
package com.icecreamshop.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.*;
import org.springframework.web.filter.CorsFilter;

@Configuration
public class CorsConfig {

    @Bean
    public CorsFilter corsFilter() {
        CorsConfiguration config = new CorsConfiguration();
        config.addAllowedOriginPattern("http://localhost:5173");
        config.addAllowedOriginPattern("http://localhost:4173");
        config.addAllowedMethod("*");
        config.addAllowedHeader("*");
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", config);
        return new CorsFilter(source);
    }
}
```

**Step 3: Create `OpenApiConfig.java`**

```java
package com.icecreamshop.config;

import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.*;
import org.springframework.context.annotation.*;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI iceCreamShopOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("Ice Cream Shop API")
                .description("REST API for the Ice Cream Pre-Order System")
                .version("1.0.0")
                .contact(new Contact().name("Ice Cream Shop").email("shop@example.com")));
    }
}
```

**Step 4: Run all backend tests to confirm nothing broke**

```bash
cd backend && mvn test -q 2>&1 | tail -5
```
Expected: `Tests run: X, Failures: 0, Errors: 0`

**Step 5: Start the server and smoke test**

```bash
cd backend && mvn spring-boot:run &
sleep 10
curl -s http://localhost:8080/api/menu/flavors | head -c 200
```
Expected: JSON array of 5 flavors

**Step 6: Kill the server**

```bash
pkill -f "spring-boot:run"
```

**Step 7: Commit**

```bash
git add backend/src/
git commit -m "feat: add WebSocket STOMP config, CORS, and OpenAPI setup"
```

---

## Task 11: Frontend Dependencies + Tailwind Setup

**Files:**
- Modify: `frontend/package.json` (via npm install)
- Modify: `frontend/vite.config.ts`
- Modify: `frontend/src/index.css`
- Modify: `frontend/src/main.tsx`

**Step 1: Install all required packages**

```bash
cd frontend && npm install \
  react-router-dom \
  @tanstack/react-query \
  axios \
  framer-motion \
  sockjs-client \
  @stomp/stompjs

npm install -D \
  tailwindcss \
  @tailwindcss/vite \
  @types/sockjs-client
```

**Step 2: Update `frontend/vite.config.ts` with Tailwind plugin and API proxy**

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
      },
      '/ws': {
        target: 'http://localhost:8080',
        ws: true,
        changeOrigin: true,
      },
    },
  },
})
```

**Step 3: Replace `frontend/src/index.css` with Tailwind import**

```css
@import "tailwindcss";

/* Design tokens */
:root {
  --color-bg: #FFF8F0;
  --color-primary: #D2691E;
  --color-accent: #FF6B9D;
  --color-surface: #FFFFFF;
  --color-success: #4CAF50;
}

body {
  background-color: var(--color-bg);
  font-family: 'DM Sans', 'Inter', system-ui, sans-serif;
}
```

**Step 4: Add Google Fonts to `frontend/index.html`**

Find the `<head>` section and add before `</head>`:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
```

**Step 5: Verify frontend builds**

```bash
cd frontend && npm run build 2>&1 | tail -5
```
Expected: Build success with no errors

**Step 6: Commit**

```bash
git add frontend/
git commit -m "feat: install React ecosystem deps (Router, Query, Framer Motion, STOMP, Tailwind v4)"
```

---

## Task 12: TypeScript Types + API Client

**Files:**
- Create: `frontend/src/types/index.ts`
- Create: `frontend/src/api/client.ts`
- Create: `frontend/src/api/menu.ts`
- Create: `frontend/src/api/orders.ts`

**Step 1: Create `frontend/src/types/index.ts`**

```typescript
export interface Flavor {
  id: number;
  name: string;
  price: number;
  available: boolean;
}

export interface Topping {
  id: number;
  name: string;
  price: number;
  available: boolean;
}

export interface Size {
  id: number;
  name: string;
  priceMultiplier: number;
}

export interface Order {
  id: number;
  customerName: string;
  flavor: Flavor;
  size: Size;
  toppings: Topping[];
  pickupTime: string;
  completed: boolean;
  estimatedPrepTime: number;
  totalPrice: number;
  placedAt: string;
}

export interface QueueStatus {
  pendingCount: number;
  completedToday: number;
  nextOrderPrepTime: number;
}

export interface PlaceOrderRequest {
  customerName: string;
  flavorId: number;
  sizeId: number;
  toppingIds: number[];
  pickupTime: string;
}

export interface OrderStatusUpdate {
  event: 'PLACED' | 'COMPLETED' | 'CANCELLED';
  order: Order;
}
```

**Step 2: Create `frontend/src/api/client.ts`**

```typescript
import axios from 'axios';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  headers: { 'Content-Type': 'application/json' },
});

export default client;
```

**Step 3: Create `frontend/src/api/menu.ts`**

```typescript
import client from './client';
import type { Flavor, Topping, Size } from '../types';

export const menuApi = {
  getFlavors: () => client.get<Flavor[]>('/menu/flavors').then(r => r.data),
  getToppings: () => client.get<Topping[]>('/menu/toppings').then(r => r.data),
  getSizes: () => client.get<Size[]>('/menu/sizes').then(r => r.data),
};
```

**Step 4: Create `frontend/src/api/orders.ts`**

```typescript
import client from './client';
import type { Order, PlaceOrderRequest, QueueStatus } from '../types';

export const ordersApi = {
  getOrders: (completed?: boolean) =>
    client.get<Order[]>('/orders', { params: completed !== undefined ? { completed } : undefined })
      .then(r => r.data),

  getOrder: (id: number) =>
    client.get<Order>(`/orders/${id}`).then(r => r.data),

  placeOrder: (data: PlaceOrderRequest) =>
    client.post<Order>('/orders', data).then(r => r.data),

  completeOrder: (id: number) =>
    client.put<Order>(`/orders/${id}/complete`).then(r => r.data),

  cancelOrder: (id: number) =>
    client.delete(`/orders/${id}`),

  getQueueStatus: () =>
    client.get<QueueStatus>('/orders/queue/status').then(r => r.data),
};
```

**Step 5: Verify TypeScript compiles**

```bash
cd frontend && npx tsc --noEmit 2>&1 | head -20
```
Expected: no output (no errors)

**Step 6: Commit**

```bash
git add frontend/src/
git commit -m "feat: add TypeScript types and typed axios API client"
```

---

## Task 13: React Query Hooks + WebSocket Hook

**Files:**
- Create: `frontend/src/hooks/useMenu.ts`
- Create: `frontend/src/hooks/useOrders.ts`
- Create: `frontend/src/hooks/useOrderQueue.ts`

**Step 1: Create `frontend/src/hooks/useMenu.ts`**

```typescript
import { useQuery } from '@tanstack/react-query';
import { menuApi } from '../api/menu';

export const useFlavors = () =>
  useQuery({ queryKey: ['flavors'], queryFn: menuApi.getFlavors, staleTime: Infinity });

export const useToppings = () =>
  useQuery({ queryKey: ['toppings'], queryFn: menuApi.getToppings, staleTime: Infinity });

export const useSizes = () =>
  useQuery({ queryKey: ['sizes'], queryFn: menuApi.getSizes, staleTime: Infinity });
```

**Step 2: Create `frontend/src/hooks/useOrders.ts`**

```typescript
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ordersApi } from '../api/orders';
import type { PlaceOrderRequest } from '../types';

export const useOrders = (completed?: boolean) =>
  useQuery({
    queryKey: ['orders', completed],
    queryFn: () => ordersApi.getOrders(completed),
    refetchInterval: false,
  });

export const useQueueStatus = () =>
  useQuery({
    queryKey: ['queueStatus'],
    queryFn: ordersApi.getQueueStatus,
    refetchInterval: 30_000,
  });

export const usePlaceOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: PlaceOrderRequest) => ordersApi.placeOrder(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['queueStatus'] });
    },
  });
};

export const useCompleteOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => ordersApi.completeOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['queueStatus'] });
    },
  });
};

export const useCancelOrder = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => ordersApi.cancelOrder(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['queueStatus'] });
    },
  });
};
```

**Step 3: Create `frontend/src/hooks/useOrderQueue.ts`** (STOMP WebSocket)

```typescript
import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { Order, OrderStatusUpdate } from '../types';

export const useOrderQueue = (initialOrders: Order[] = []) => {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    const stompClient = new Client({
      webSocketFactory: () => new SockJS('/ws'),
      onConnect: () => {
        stompClient.subscribe('/topic/orders', (message) => {
          const update: OrderStatusUpdate = JSON.parse(message.body);
          setOrders(prev => {
            switch (update.event) {
              case 'PLACED':
                return [...prev, update.order];
              case 'COMPLETED':
                return prev.map(o => o.id === update.order.id ? update.order : o);
              case 'CANCELLED':
                return prev.filter(o => o.id !== update.order.id);
              default:
                return prev;
            }
          });
        });
      },
      reconnectDelay: 5000,
    });

    stompClient.activate();
    clientRef.current = stompClient;

    return () => { stompClient.deactivate(); };
  }, []);

  // Sync with server data when it loads
  useEffect(() => {
    if (initialOrders.length > 0) setOrders(initialOrders);
  }, [initialOrders]);

  return orders;
};
```

**Step 4: Verify TypeScript compiles**

```bash
cd frontend && npx tsc --noEmit 2>&1 | head -20
```
Expected: no errors

**Step 5: Commit**

```bash
git add frontend/src/
git commit -m "feat: add React Query hooks and STOMP WebSocket hook for live order queue"
```

---

## Task 14: App Router + Layout + React Query Provider

**Files:**
- Modify: `frontend/src/main.tsx`
- Modify: `frontend/src/App.tsx`
- Create: `frontend/src/components/Navigation.tsx`

**Step 1: Update `frontend/src/main.tsx`**

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import './index.css'
import App from './App.tsx'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, staleTime: 30_000 },
  },
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
)
```

**Step 2: Update `frontend/src/App.tsx`**

```tsx
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Navigation from './components/Navigation'
import OrderBuilder from './pages/OrderBuilder'
import QueueDashboard from './pages/QueueDashboard'
import MenuPage from './pages/MenuPage'

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen" style={{ backgroundColor: 'var(--color-bg)' }}>
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Navigate to="/order" replace />} />
            <Route path="/order" element={<OrderBuilder />} />
            <Route path="/queue" element={<QueueDashboard />} />
            <Route path="/menu" element={<MenuPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  )
}
```

**Step 3: Create `frontend/src/components/Navigation.tsx`**

```tsx
import { NavLink } from 'react-router-dom'

const links = [
  { to: '/order', label: '🍦 Order' },
  { to: '/queue', label: '📋 Queue' },
  { to: '/menu', label: '🍨 Menu' },
]

export default function Navigation() {
  return (
    <nav className="sticky top-0 z-50 shadow-sm" style={{ backgroundColor: 'var(--color-primary)' }}>
      <div className="max-w-7xl mx-auto px-4 flex items-center gap-2 h-14">
        <span className="text-white font-bold text-lg mr-6">🍦 Sweet Scoops</span>
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-white text-[#D2691E]'
                  : 'text-white/80 hover:text-white hover:bg-white/20'
              }`
            }
          >
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
```

**Step 4: Create page stub files so App.tsx resolves**

```bash
mkdir -p frontend/src/pages
```

Create `frontend/src/pages/OrderBuilder.tsx`:
```tsx
export default function OrderBuilder() {
  return <div className="text-2xl font-bold text-[#D2691E]">Order Builder — coming soon</div>
}
```

Create `frontend/src/pages/QueueDashboard.tsx`:
```tsx
export default function QueueDashboard() {
  return <div className="text-2xl font-bold text-[#D2691E]">Queue Dashboard — coming soon</div>
}
```

Create `frontend/src/pages/MenuPage.tsx`:
```tsx
export default function MenuPage() {
  return <div className="text-2xl font-bold text-[#D2691E]">Menu — coming soon</div>
}
```

**Step 5: Delete unused files**

```bash
rm frontend/src/Scene.tsx frontend/src/App.css
```

**Step 6: Verify build passes**

```bash
cd frontend && npm run build 2>&1 | tail -5
```
Expected: BUILD SUCCESS

**Step 7: Commit**

```bash
git add frontend/src/
git commit -m "feat: set up React Router, QueryClient provider, and sticky navigation"
```

---

## Task 15: Order Builder Page

**Files:**
- Modify: `frontend/src/pages/OrderBuilder.tsx`
- Create: `frontend/src/components/FlavorCard.tsx`
- Create: `frontend/src/components/SizeSelector.tsx`
- Create: `frontend/src/components/ToppingChip.tsx`
- Create: `frontend/src/components/OrderSummaryCard.tsx`

**Step 1: Create `frontend/src/components/FlavorCard.tsx`**

```tsx
import { motion } from 'framer-motion'
import type { Flavor } from '../types'

const FLAVOR_COLORS: Record<string, string> = {
  'Vanilla': '#F5E6C8',
  'Chocolate': '#8B4513',
  'Strawberry': '#FF6B9D',
  'Mint Chocolate Chip': '#98D8C8',
  'Cookie Dough': '#C4A882',
}

interface Props {
  flavor: Flavor
  selected: boolean
  onSelect: (flavor: Flavor) => void
}

export default function FlavorCard({ flavor, selected, onSelect }: Props) {
  const bg = FLAVOR_COLORS[flavor.name] ?? '#EEE'
  return (
    <motion.button
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onSelect(flavor)}
      className={`relative w-full rounded-2xl p-4 text-left transition-all border-2 cursor-pointer ${
        selected
          ? 'border-[#D2691E] shadow-lg ring-2 ring-[#D2691E]/30'
          : 'border-transparent shadow hover:shadow-md'
      }`}
      style={{ backgroundColor: bg }}
    >
      {selected && (
        <span className="absolute top-2 right-2 w-5 h-5 rounded-full bg-[#D2691E] flex items-center justify-center text-white text-xs">✓</span>
      )}
      <div className="font-semibold text-gray-800">{flavor.name}</div>
      <div className="text-sm text-gray-600 mt-1">${flavor.price.toFixed(2)}</div>
    </motion.button>
  )
}
```

**Step 2: Create `frontend/src/components/SizeSelector.tsx`**

```tsx
import { motion } from 'framer-motion'
import type { Size } from '../types'

const SIZE_SCALE = { 'Small': 0.7, 'Medium': 0.85, 'Large': 1.0 }

interface Props {
  sizes: Size[]
  selected: Size | null
  flavor: { price: number } | null
  onSelect: (size: Size) => void
}

export default function SizeSelector({ sizes, selected, flavor, onSelect }: Props) {
  return (
    <div className="flex gap-4 justify-center">
      {sizes.map(size => {
        const scale = SIZE_SCALE[size.name as keyof typeof SIZE_SCALE] ?? 0.8
        const price = flavor ? (flavor.price * size.priceMultiplier).toFixed(2) : '—'
        const isSelected = selected?.id === size.id
        return (
          <motion.button
            key={size.id}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(size)}
            className={`flex flex-col items-center gap-2 p-4 rounded-2xl border-2 cursor-pointer transition-all ${
              isSelected
                ? 'border-[#D2691E] bg-[#D2691E]/10'
                : 'border-gray-200 bg-white hover:border-[#D2691E]/40'
            }`}
          >
            <div
              className="rounded-full bg-gradient-to-b from-[#FF6B9D] to-[#D2691E]"
              style={{ width: `${scale * 64}px`, height: `${scale * 64}px` }}
            />
            <span className="font-semibold text-gray-700">{size.name}</span>
            <span className="text-xs text-gray-500">×{size.priceMultiplier}</span>
          </motion.button>
        )
      })}
    </div>
  )
}
```

**Step 3: Create `frontend/src/components/ToppingChip.tsx`**

```tsx
import { motion } from 'framer-motion'
import type { Topping } from '../types'

interface Props {
  topping: Topping
  selected: boolean
  onToggle: (topping: Topping) => void
}

export default function ToppingChip({ topping, selected, onToggle }: Props) {
  return (
    <motion.button
      whileTap={{ scale: 0.93 }}
      onClick={() => onToggle(topping)}
      className={`px-4 py-2 rounded-full text-sm font-medium border-2 transition-all cursor-pointer ${
        selected
          ? 'bg-[#FF6B9D] border-[#FF6B9D] text-white shadow'
          : 'bg-white border-gray-200 text-gray-700 hover:border-[#FF6B9D]/60'
      }`}
    >
      {topping.name} <span className="opacity-70">+${topping.price.toFixed(2)}</span>
    </motion.button>
  )
}
```

**Step 4: Create `frontend/src/components/OrderSummaryCard.tsx`**

```tsx
import { motion, AnimatePresence } from 'framer-motion'
import type { Flavor, Size, Topping } from '../types'

interface Props {
  flavor: Flavor | null
  size: Size | null
  toppings: Topping[]
  customerName: string
  pickupTime: string
  totalPrice: number
}

export default function OrderSummaryCard({ flavor, size, toppings, customerName, pickupTime, totalPrice }: Props) {
  return (
    <div className="bg-white rounded-3xl shadow-xl p-6 sticky top-24 border border-gray-100">
      <h2 className="text-xl font-bold text-[#D2691E] mb-4">Your Order</h2>

      <div className="flex justify-center mb-6">
        <motion.div
          animate={{ scale: flavor ? 1 : 0.8 }}
          className="w-24 h-24 rounded-full flex items-center justify-center text-5xl bg-gradient-to-b from-[#FFF8F0] to-[#FFE4C4] shadow-inner"
        >
          🍦
        </motion.div>
      </div>

      <div className="space-y-3 text-sm">
        <SummaryRow label="Flavor" value={flavor?.name} />
        <SummaryRow label="Size" value={size?.name} />
        <SummaryRow
          label="Toppings"
          value={toppings.length > 0 ? toppings.map(t => t.name).join(', ') : 'None'}
        />
        <AnimatePresence>
          {customerName && <SummaryRow key="name" label="Name" value={customerName} />}
          {pickupTime && <SummaryRow key="time" label="Pickup" value={pickupTime} />}
        </AnimatePresence>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100 flex justify-between items-center">
        <span className="text-gray-500 font-medium">Total</span>
        <motion.span
          key={totalPrice}
          initial={{ scale: 1.2, color: '#FF6B9D' }}
          animate={{ scale: 1, color: '#D2691E' }}
          className="text-2xl font-bold"
        >
          ${totalPrice.toFixed(2)}
        </motion.span>
      </div>
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex justify-between"
    >
      <span className="text-gray-400">{label}</span>
      <span className="font-medium text-gray-700">{value ?? '—'}</span>
    </motion.div>
  )
}
```

**Step 5: Implement full `frontend/src/pages/OrderBuilder.tsx`**

```tsx
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useFlavors, useSizes, useToppings } from '../hooks/useMenu'
import { usePlaceOrder } from '../hooks/useOrders'
import FlavorCard from '../components/FlavorCard'
import SizeSelector from '../components/SizeSelector'
import ToppingChip from '../components/ToppingChip'
import OrderSummaryCard from '../components/OrderSummaryCard'
import type { Flavor, Size, Topping } from '../types'

const STEPS = ['Flavor', 'Size', 'Toppings', 'Details']

export default function OrderBuilder() {
  const [step, setStep] = useState(0)
  const [flavor, setFlavor] = useState<Flavor | null>(null)
  const [size, setSize] = useState<Size | null>(null)
  const [toppings, setToppings] = useState<Topping[]>([])
  const [customerName, setCustomerName] = useState('')
  const [pickupTime, setPickupTime] = useState('')
  const [success, setSuccess] = useState(false)

  const { data: flavors = [], isLoading: loadingFlavors } = useFlavors()
  const { data: sizes = [], isLoading: loadingSizes } = useSizes()
  const { data: allToppings = [], isLoading: loadingToppings } = useToppings()
  const placeOrder = usePlaceOrder()

  const totalPrice = flavor && size
    ? (flavor.price + toppings.reduce((sum, t) => sum + t.price, 0)) * size.priceMultiplier
    : 0

  const toggleTopping = (t: Topping) =>
    setToppings(prev => prev.some(x => x.id === t.id) ? prev.filter(x => x.id !== t.id) : [...prev, t])

  const canAdvance = () => {
    if (step === 0) return flavor !== null
    if (step === 1) return size !== null
    if (step === 2) return true
    return customerName.trim().length > 0 && pickupTime.trim().length > 0
  }

  const handleSubmit = async () => {
    if (!flavor || !size) return
    await placeOrder.mutateAsync({
      customerName: customerName.trim(),
      flavorId: flavor.id,
      sizeId: size.id,
      toppingIds: toppings.map(t => t.id),
      pickupTime: pickupTime.trim(),
    })
    setSuccess(true)
  }

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center min-h-[60vh] gap-4"
      >
        <motion.div
          animate={{ rotate: [0, -10, 10, -10, 0], scale: [1, 1.2, 1] }}
          transition={{ duration: 0.6 }}
          className="text-8xl"
        >
          🍦
        </motion.div>
        <h2 className="text-3xl font-bold text-[#D2691E]">Order Placed!</h2>
        <p className="text-gray-600">Your ice cream is being prepared, {customerName}!</p>
        <button
          onClick={() => { setSuccess(false); setStep(0); setFlavor(null); setSize(null); setToppings([]); setCustomerName(''); setPickupTime(''); }}
          className="mt-4 px-6 py-3 bg-[#D2691E] text-white rounded-full font-semibold hover:bg-[#B8560F] transition-colors"
        >
          Order Another
        </button>
      </motion.div>
    )
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left: Step form */}
      <div className="lg:col-span-2">
        {/* Step indicator */}
        <div className="flex gap-2 mb-8">
          {STEPS.map((label, i) => (
            <div key={label} className="flex items-center gap-2">
              <button
                onClick={() => i < step && setStep(i)}
                className={`w-8 h-8 rounded-full text-sm font-bold transition-all ${
                  i === step ? 'bg-[#D2691E] text-white scale-110' :
                  i < step ? 'bg-[#4CAF50] text-white cursor-pointer' :
                  'bg-gray-200 text-gray-400'
                }`}
              >
                {i < step ? '✓' : i + 1}
              </button>
              <span className={`text-sm font-medium hidden sm:block ${i === step ? 'text-[#D2691E]' : 'text-gray-400'}`}>
                {label}
              </span>
              {i < STEPS.length - 1 && <div className={`flex-1 h-0.5 w-8 ${i < step ? 'bg-[#4CAF50]' : 'bg-gray-200'}`} />}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.25 }}
          >
            {/* Step 0: Flavor */}
            {step === 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Pick your flavor</h2>
                <p className="text-gray-500 mb-6">Choose one of our premium flavors</p>
                {loadingFlavors ? <Skeleton /> : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {flavors.map(f => (
                      <FlavorCard key={f.id} flavor={f} selected={flavor?.id === f.id} onSelect={setFlavor} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 1: Size */}
            {step === 1 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Choose your size</h2>
                <p className="text-gray-500 mb-6">Bigger is always better</p>
                {loadingSizes ? <Skeleton /> : (
                  <SizeSelector sizes={sizes} selected={size} flavor={flavor} onSelect={setSize} />
                )}
              </div>
            )}

            {/* Step 2: Toppings */}
            {step === 2 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Add toppings</h2>
                <p className="text-gray-500 mb-6">Select as many as you'd like</p>
                {loadingToppings ? <Skeleton /> : (
                  <div className="flex flex-wrap gap-3">
                    {allToppings.map(t => (
                      <ToppingChip
                        key={t.id}
                        topping={t}
                        selected={toppings.some(x => x.id === t.id)}
                        onToggle={toggleTopping}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Step 3: Details */}
            {step === 3 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-2">Your details</h2>
                <p className="text-gray-500 mb-6">Almost there!</p>
                <div className="space-y-4 max-w-sm">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Your name</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={e => setCustomerName(e.target.value)}
                      placeholder="e.g. Alice"
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-[#D2691E] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Pickup time</label>
                    <input
                      type="text"
                      value={pickupTime}
                      onChange={e => setPickupTime(e.target.value)}
                      placeholder="e.g. 3:30 PM"
                      className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 focus:outline-none focus:border-[#D2691E] transition-colors"
                    />
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Navigation buttons */}
        <div className="flex justify-between mt-8">
          <button
            onClick={() => setStep(s => s - 1)}
            disabled={step === 0}
            className="px-6 py-2.5 rounded-full border-2 border-gray-200 text-gray-600 font-medium disabled:opacity-30 hover:border-gray-300 transition-colors"
          >
            ← Back
          </button>

          {step < STEPS.length - 1 ? (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={() => setStep(s => s + 1)}
              disabled={!canAdvance()}
              className="px-6 py-2.5 rounded-full bg-[#D2691E] text-white font-semibold disabled:opacity-40 hover:bg-[#B8560F] transition-colors"
            >
              Continue →
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleSubmit}
              disabled={!canAdvance() || placeOrder.isPending}
              className="px-8 py-2.5 rounded-full bg-[#FF6B9D] text-white font-semibold disabled:opacity-40 hover:bg-[#E85A8A] transition-colors"
            >
              {placeOrder.isPending ? 'Placing...' : 'Place Order 🍦'}
            </motion.button>
          )}
        </div>
      </div>

      {/* Right: summary */}
      <div className="lg:col-span-1">
        <OrderSummaryCard
          flavor={flavor}
          size={size}
          toppings={toppings}
          customerName={customerName}
          pickupTime={pickupTime}
          totalPrice={totalPrice}
        />
      </div>
    </div>
  )
}

function Skeleton() {
  return (
    <div className="grid grid-cols-3 gap-3">
      {[1,2,3].map(i => (
        <div key={i} className="h-20 rounded-2xl bg-gray-100 animate-pulse" />
      ))}
    </div>
  )
}
```

**Step 6: Verify build**

```bash
cd frontend && npm run build 2>&1 | tail -5
```
Expected: BUILD SUCCESS

**Step 7: Commit**

```bash
git add frontend/src/
git commit -m "feat: build Order Builder with 4-step flow, live price, and success animation"
```

---

## Task 16: Live Queue Dashboard

**Files:**
- Modify: `frontend/src/pages/QueueDashboard.tsx`
- Create: `frontend/src/components/OrderCard.tsx`
- Create: `frontend/src/components/QueueStatsBar.tsx`

**Step 1: Create `frontend/src/components/QueueStatsBar.tsx`**

```tsx
import type { QueueStatus } from '../types'

interface Props { status: QueueStatus }

export default function QueueStatsBar({ status }: Props) {
  return (
    <div className="grid grid-cols-3 gap-4 mb-8">
      {[
        { label: 'Pending', value: status.pendingCount, color: '#FF6B9D' },
        { label: 'Next prep time', value: `${status.nextOrderPrepTime} min`, color: '#D2691E' },
        { label: 'Completed today', value: status.completedToday, color: '#4CAF50' },
      ].map(({ label, value, color }) => (
        <div key={label} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-center">
          <div className="text-3xl font-bold" style={{ color }}>{value}</div>
          <div className="text-sm text-gray-500 mt-1">{label}</div>
        </div>
      ))}
    </div>
  )
}
```

**Step 2: Create `frontend/src/components/OrderCard.tsx`**

```tsx
import { motion } from 'framer-motion'
import type { Order } from '../types'

interface Props {
  order: Order
  onComplete?: (id: number) => void
  onCancel?: (id: number) => void
  isPending?: boolean
}

export default function OrderCard({ order, onComplete, onCancel, isPending }: Props) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4"
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <span className="text-xs text-gray-400 font-mono">#{order.id}</span>
          <h3 className="font-bold text-gray-800">{order.customerName}</h3>
        </div>
        <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium">
          {order.estimatedPrepTime} min
        </span>
      </div>

      <div className="text-sm text-gray-600 space-y-1 mb-3">
        <div>🍦 {order.flavor.name} · {order.size.name}</div>
        {order.toppings.length > 0 && (
          <div>✨ {order.toppings.map(t => t.name).join(', ')}</div>
        )}
        <div>🕐 Pickup: {order.pickupTime}</div>
      </div>

      <div className="flex items-center justify-between">
        <span className="font-bold text-[#D2691E]">${order.totalPrice.toFixed(2)}</span>
        {!order.completed && onComplete && onCancel && (
          <div className="flex gap-2">
            <button
              onClick={() => onCancel(order.id)}
              className="text-xs px-3 py-1 rounded-full border border-gray-200 text-gray-500 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={() => onComplete(order.id)}
              disabled={isPending}
              className="text-xs px-3 py-1 rounded-full bg-[#4CAF50] text-white hover:bg-[#45A049] transition-colors disabled:opacity-50"
            >
              Complete ✓
            </button>
          </div>
        )}
        {order.completed && (
          <span className="text-xs text-[#4CAF50] font-semibold">✓ Done</span>
        )}
      </div>
    </motion.div>
  )
}
```

**Step 3: Implement `frontend/src/pages/QueueDashboard.tsx`**

```tsx
import { AnimatePresence } from 'framer-motion'
import { useOrders, useQueueStatus, useCompleteOrder, useCancelOrder } from '../hooks/useOrders'
import { useOrderQueue } from '../hooks/useOrderQueue'
import OrderCard from '../components/OrderCard'
import QueueStatsBar from '../components/QueueStatsBar'

export default function QueueDashboard() {
  const { data: pendingData = [] } = useOrders(false)
  const { data: completedData = [] } = useOrders(true)
  const { data: queueStatus } = useQueueStatus()

  // Live updates via WebSocket, seeded with server data
  const liveOrders = useOrderQueue([...pendingData, ...completedData])

  const pendingOrders = liveOrders.filter(o => !o.completed)
  const completedOrders = liveOrders.filter(o => o.completed)

  const completeOrder = useCompleteOrder()
  const cancelOrder = useCancelOrder()

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-[#D2691E]">Live Queue</h1>
        <p className="text-gray-500 mt-1">Orders update in real-time via WebSocket</p>
      </div>

      {queueStatus && <QueueStatsBar status={queueStatus} />}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pending column */}
        <div>
          <h2 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF6B9D] inline-block" />
            Pending ({pendingOrders.length})
          </h2>
          <div className="space-y-3 min-h-[120px]">
            <AnimatePresence>
              {pendingOrders.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                  No pending orders 🍦
                </div>
              )}
              {pendingOrders.map(order => (
                <OrderCard
                  key={order.id}
                  order={order}
                  onComplete={id => completeOrder.mutate(id)}
                  onCancel={id => cancelOrder.mutate(id)}
                  isPending={completeOrder.isPending || cancelOrder.isPending}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* Completed column */}
        <div>
          <h2 className="font-bold text-gray-700 mb-4 flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#4CAF50] inline-block" />
            Completed ({completedOrders.length})
          </h2>
          <div className="space-y-3 min-h-[120px]">
            <AnimatePresence>
              {completedOrders.length === 0 && (
                <div className="text-center text-gray-400 py-12 border-2 border-dashed border-gray-200 rounded-2xl">
                  No completed orders yet
                </div>
              )}
              {completedOrders.map(order => (
                <OrderCard key={order.id} order={order} />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  )
}
```

**Step 4: Verify build**

```bash
cd frontend && npm run build 2>&1 | tail -5
```

**Step 5: Commit**

```bash
git add frontend/src/
git commit -m "feat: build live Queue Dashboard with WebSocket real-time updates and kanban layout"
```

---

## Task 17: Menu Page

**Files:**
- Modify: `frontend/src/pages/MenuPage.tsx`

**Step 1: Implement `frontend/src/pages/MenuPage.tsx`**

```tsx
import { useFlavors, useSizes, useToppings } from '../hooks/useMenu'

const FLAVOR_COLORS: Record<string, string> = {
  'Vanilla': '#F5E6C8',
  'Chocolate': '#8B4513',
  'Strawberry': '#FF6B9D',
  'Mint Chocolate Chip': '#98D8C8',
  'Cookie Dough': '#C4A882',
}

export default function MenuPage() {
  const { data: flavors = [], isLoading: lf } = useFlavors()
  const { data: toppings = [], isLoading: lt } = useToppings()
  const { data: sizes = [], isLoading: ls } = useSizes()

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-bold text-[#D2691E] mb-2">Our Menu</h1>
      <p className="text-gray-500 mb-10">Premium ingredients, handcrafted scoops</p>

      {/* Flavors */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-gray-700 mb-4">Flavors</h2>
        {lf ? <Skeleton /> : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {flavors.map(flavor => (
              <div
                key={flavor.id}
                className="rounded-2xl p-4 text-center shadow-sm"
                style={{ backgroundColor: FLAVOR_COLORS[flavor.name] ?? '#EEE' }}
              >
                <div className="text-2xl mb-2">🍦</div>
                <div className="font-semibold text-gray-800 text-sm">{flavor.name}</div>
                <div className="text-gray-600 text-xs mt-1">${flavor.price.toFixed(2)}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Sizes */}
      <section className="mb-12">
        <h2 className="text-xl font-bold text-gray-700 mb-4">Sizes</h2>
        {ls ? <Skeleton /> : (
          <div className="flex gap-4">
            {sizes.map(size => (
              <div key={size.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 text-center flex-1">
                <div className="font-bold text-[#D2691E] text-lg">{size.name}</div>
                <div className="text-gray-500 text-sm mt-1">×{size.priceMultiplier} price</div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Toppings */}
      <section>
        <h2 className="text-xl font-bold text-gray-700 mb-4">Toppings</h2>
        {lt ? <Skeleton /> : (
          <div className="flex flex-wrap gap-3">
            {toppings.map(topping => (
              <div
                key={topping.id}
                className="bg-white rounded-full px-4 py-2 shadow-sm border border-gray-100 flex items-center gap-2"
              >
                <span className="font-medium text-gray-700">{topping.name}</span>
                <span className="text-[#FF6B9D] font-semibold text-sm">+${topping.price.toFixed(2)}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

function Skeleton() {
  return (
    <div className="flex gap-3">
      {[1,2,3].map(i => <div key={i} className="h-16 flex-1 rounded-2xl bg-gray-100 animate-pulse" />)}
    </div>
  )
}
```

**Step 2: Verify final build**

```bash
cd frontend && npm run build 2>&1 | tail -5
```
Expected: BUILD SUCCESS, no TypeScript errors, no ESLint errors

**Step 3: Commit**

```bash
git add frontend/src/
git commit -m "feat: add Menu page with flavor grid, size cards, and topping pills"
```

---

## Task 18: Run Security Review + API Documentation

**Step 1: Run security-reviewer agent on backend**

Use the `security-reviewer` agent on the `backend/src/` directory. Focus on: SQL injection (none expected with JPA), CORS configuration, WebSocket auth, input validation completeness.

**Step 2: Run api-documenter agent**

Use the `api-documenter` agent to verify all 9 endpoints have `@Operation` annotations and generate/validate the OpenAPI spec. Verify Swagger UI works at `http://localhost:8080/swagger-ui.html`.

**Step 3: Fix any issues found**

Address security findings or missing annotations before proceeding.

**Step 4: Commit fixes**

```bash
git add -p
git commit -m "fix: address security review findings and complete API documentation"
```

---

## Task 19: End-to-End Verification

**Step 1: Start backend**

```bash
cd backend && mvn spring-boot:run > /tmp/backend.log 2>&1 &
sleep 12
curl -s http://localhost:8080/api/menu/flavors | python3 -m json.tool | head -20
```
Expected: 5 flavors in JSON

**Step 2: Verify all endpoints**

```bash
# Place an order
curl -s -X POST http://localhost:8080/api/orders \
  -H "Content-Type: application/json" \
  -d '{"customerName":"Test","flavorId":1,"sizeId":1,"toppingIds":[1,2],"pickupTime":"3:00 PM"}' \
  | python3 -m json.tool

# Get queue status
curl -s http://localhost:8080/api/orders/queue/status | python3 -m json.tool

# Complete the order (use the id from above)
curl -s -X PUT http://localhost:8080/api/orders/1/complete | python3 -m json.tool
```

**Step 3: Start frontend**

```bash
cd frontend && npm run dev &
sleep 5
```

**Step 4: Smoke test in browser**

Open `http://localhost:5173` and verify:
- [ ] Navigation shows 3 tabs (Order, Queue, Menu)
- [ ] Menu page loads all flavors, toppings, sizes from API
- [ ] Order Builder step 1 shows flavor cards
- [ ] Selecting a flavor enables Continue button
- [ ] All 4 steps complete and "Place Order" submits successfully
- [ ] Success screen appears with customer name
- [ ] Queue dashboard shows the just-placed order in Pending column
- [ ] "Complete" button moves order to Completed column in real-time (no refresh)

**Step 5: Run all backend tests one final time**

```bash
cd backend && mvn test 2>&1 | tail -10
```
Expected: All tests pass, 0 failures, 0 errors

**Step 6: Stop servers and commit**

```bash
pkill -f "spring-boot:run"; pkill -f "vite"
git add -A
git commit -m "feat: end-to-end verified Spring Boot + React full-stack ice cream shop"
```

---

## Summary

| Phase | Tasks | Outcome |
|-------|-------|---------|
| Backend scaffold | 1 | Spring Boot 3.4 project with Maven, H2, all deps |
| Backend data layer | 2–3 | JPA entities + repositories with @DataJpaTest coverage |
| Backend contract | 4–5 | DTOs (records), exceptions, global error handler |
| Backend business | 6–7 | MenuService + OrderService (TDD with Mockito) |
| Backend API | 8–9 | MenuController + OrderController (@WebMvcTest coverage) |
| Backend infra | 10 | WebSocket STOMP, CORS, OpenAPI |
| Frontend deps | 11 | Tailwind v4, React Query, Framer Motion, STOMP |
| Frontend data | 12–13 | Types, axios client, React Query hooks, WebSocket hook |
| Frontend app shell | 14 | Router, providers, navigation |
| Frontend UI | 15–17 | Order Builder, Live Queue, Menu page |
| Quality | 18–19 | Security review, API docs, E2E verification |
