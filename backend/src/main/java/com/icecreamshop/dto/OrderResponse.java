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
