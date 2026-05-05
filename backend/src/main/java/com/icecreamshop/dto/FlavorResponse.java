package com.icecreamshop.dto;

import com.icecreamshop.model.entity.FlavorEntity;

public record FlavorResponse(Long id, String name, double price, boolean available) {
    public static FlavorResponse from(FlavorEntity e) {
        return new FlavorResponse(e.getId(), e.getName(), e.getPrice(), e.isAvailable());
    }
}
