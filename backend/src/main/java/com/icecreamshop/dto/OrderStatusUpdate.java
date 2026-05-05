package com.icecreamshop.dto;

public record OrderStatusUpdate(String event, OrderResponse order) {
    public static OrderStatusUpdate placed(OrderResponse order) {
        return new OrderStatusUpdate("PLACED", order);
    }

    public static OrderStatusUpdate completed(OrderResponse order) {
        return new OrderStatusUpdate("COMPLETED", order);
    }

    public static OrderStatusUpdate cancelled(Long id) {
        return new OrderStatusUpdate("CANCELLED",
                new OrderResponse(id, null, null, null, null, null, false, 0, 0, null));
    }
}
