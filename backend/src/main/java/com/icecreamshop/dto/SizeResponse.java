package com.icecreamshop.dto;

import com.icecreamshop.model.entity.SizeEntity;

public record SizeResponse(Long id, String name, double priceMultiplier) {
    public static SizeResponse from(SizeEntity e) {
        return new SizeResponse(e.getId(), e.getName(), e.getPriceMultiplier());
    }
}
