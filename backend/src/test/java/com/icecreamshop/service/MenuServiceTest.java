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
