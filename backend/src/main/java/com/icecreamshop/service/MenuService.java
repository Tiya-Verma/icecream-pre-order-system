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
