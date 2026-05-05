package com.icecreamshop.dto;

import com.icecreamshop.model.entity.ToppingEntity;

public record ToppingResponse(Long id, String name, double price, boolean available) {
    public static ToppingResponse from(ToppingEntity e) {
        return new ToppingResponse(e.getId(), e.getName(), e.getPrice(), e.isAvailable());
    }
}
