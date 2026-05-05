package com.icecreamshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

public record PlaceOrderRequest(
        @NotBlank(message = "Customer name is required")
        @Size(max = 100, message = "Customer name must be 100 characters or fewer")
        String customerName,

        @NotNull(message = "Flavor is required")
        Long flavorId,

        @NotNull(message = "Size is required")
        Long sizeId,

        @Size(max = 10, message = "Too many toppings selected")
        List<Long> toppingIds,

        @NotBlank(message = "Pickup time is required")
        @Size(max = 50, message = "Pickup time must be 50 characters or fewer")
        String pickupTime
) {}
