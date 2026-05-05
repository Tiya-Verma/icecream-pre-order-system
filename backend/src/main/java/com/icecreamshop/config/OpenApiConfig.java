package com.icecreamshop.config;

import io.swagger.v3.oas.models.*;
import io.swagger.v3.oas.models.info.*;
import org.springframework.context.annotation.*;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI iceCreamShopOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("Ice Cream Shop API")
                .description("REST API for the Ice Cream Pre-Order System")
                .version("1.0.0")
                .contact(new Contact().name("Ice Cream Shop").email("shop@example.com")));
    }
}
