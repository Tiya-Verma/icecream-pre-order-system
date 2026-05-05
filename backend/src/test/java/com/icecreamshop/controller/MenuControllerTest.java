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
