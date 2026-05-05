package com.icecreamshop.controller;

import com.icecreamshop.dto.*;
import com.icecreamshop.service.MenuService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/menu")
@Tag(name = "Menu", description = "Retrieve available flavors, toppings, and sizes")
public class MenuController {

    private final MenuService menuService;

    public MenuController(MenuService menuService) {
        this.menuService = menuService;
    }

    @GetMapping("/flavors")
    @Operation(summary = "List all available flavors", description = "Returns all ice cream flavors that are currently available for ordering.")
    @ApiResponse(responseCode = "200", description = "List of flavors returned successfully")
    public List<FlavorResponse> getFlavors() {
        return menuService.getFlavors();
    }

    @GetMapping("/toppings")
    @Operation(summary = "List all available toppings", description = "Returns all toppings that can be added to an ice cream order.")
    @ApiResponse(responseCode = "200", description = "List of toppings returned successfully")
    public List<ToppingResponse> getToppings() {
        return menuService.getToppings();
    }

    @GetMapping("/sizes")
    @Operation(summary = "List all available sizes", description = "Returns all size options with their price multipliers.")
    @ApiResponse(responseCode = "200", description = "List of sizes returned successfully")
    public List<SizeResponse> getSizes() {
        return menuService.getSizes();
    }
}
