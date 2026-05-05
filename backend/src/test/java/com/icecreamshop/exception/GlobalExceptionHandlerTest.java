package com.icecreamshop.exception;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.web.bind.annotation.*;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(GlobalExceptionHandlerTest.TestController.class)
@Import({GlobalExceptionHandler.class, GlobalExceptionHandlerTest.TestController.class})
class GlobalExceptionHandlerTest {

    @Autowired MockMvc mockMvc;

    @RestController
    static class TestController {
        @GetMapping("/test/not-found")
        void notFound() { throw new OrderNotFoundException(99L); }

        @GetMapping("/test/menu-not-found")
        void menuNotFound() { throw new MenuItemNotFoundException("Flavor", 99L); }
    }

    @Test
    void orderNotFoundException_returns404() throws Exception {
        mockMvc.perform(get("/test/not-found"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.status").value(404))
            .andExpect(jsonPath("$.message").value("Order not found: 99"));
    }

    @Test
    void menuItemNotFoundException_returns404() throws Exception {
        mockMvc.perform(get("/test/menu-not-found"))
            .andExpect(status().isNotFound())
            .andExpect(jsonPath("$.message").value("Flavor not found: 99"));
    }
}
