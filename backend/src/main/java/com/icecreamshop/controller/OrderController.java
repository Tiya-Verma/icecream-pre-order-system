package com.icecreamshop.controller;

import com.icecreamshop.dto.*;
import com.icecreamshop.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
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
    @Operation(summary = "List orders, optionally filtered by status",
               description = "Returns all orders. Pass completed=true for completed orders, completed=false for pending orders, or omit for all orders.")
    @ApiResponse(responseCode = "200", description = "List of orders returned successfully")
    public List<OrderResponse> getOrders(
            @Parameter(description = "Filter by completion status; omit to get all orders")
            @RequestParam(required = false) Boolean completed) {
        return orderService.getOrders(Optional.ofNullable(completed));
    }

    @GetMapping("/queue/status")
    @Operation(summary = "Get queue statistics", description = "Returns the number of pending orders, completed orders today, and the next order's estimated prep time.")
    @ApiResponse(responseCode = "200", description = "Queue status returned successfully")
    public QueueStatusResponse getQueueStatus() {
        return orderService.getQueueStatus();
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a single order by ID", description = "Returns the full details of a specific order including flavor, size, toppings, and total price.")
    @ApiResponse(responseCode = "200", description = "Order found and returned")
    @ApiResponse(responseCode = "404", description = "Order not found")
    public OrderResponse getOrder(@PathVariable Long id) {
        return orderService.getOrder(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Place a new order", description = "Creates a new ice cream order. The order is immediately added to the pending queue and a WebSocket broadcast is sent.")
    @ApiResponse(responseCode = "201", description = "Order placed successfully")
    @ApiResponse(responseCode = "400", description = "Validation error — missing or invalid fields")
    public OrderResponse placeOrder(@Valid @RequestBody PlaceOrderRequest request) {
        return orderService.placeOrder(request);
    }

    @PutMapping("/{id}/complete")
    @Operation(summary = "Mark an order as completed", description = "Marks the specified order as completed and moves it from the pending queue. Broadcasts a COMPLETED event via WebSocket.")
    @ApiResponse(responseCode = "200", description = "Order marked as completed")
    @ApiResponse(responseCode = "404", description = "Order not found")
    public OrderResponse completeOrder(@PathVariable Long id) {
        return orderService.completeOrder(id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Cancel and remove an order", description = "Cancels and permanently removes the specified order. Broadcasts a CANCELLED event via WebSocket.")
    @ApiResponse(responseCode = "204", description = "Order cancelled successfully")
    @ApiResponse(responseCode = "404", description = "Order not found")
    public void cancelOrder(@PathVariable Long id) {
        orderService.cancelOrder(id);
    }
}
