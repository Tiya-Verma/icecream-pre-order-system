package com.icecreamshop.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.icecreamshop.dto.*;
import com.icecreamshop.service.OrderService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(OrderController.class)
class OrderControllerTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @MockitoBean OrderService orderService;

    private OrderResponse sampleOrder() {
        return new OrderResponse(
            1L, "Alice",
            new FlavorResponse(1L, "Vanilla", 3.50, true),
            new SizeResponse(1L, "Small", 1.0),
            List.of(),
            "3:00 PM", false, 5, 3.50, LocalDateTime.now()
        );
    }

    @Test
    void getOrders_returns200WithList() throws Exception {
        when(orderService.getOrders(Optional.empty())).thenReturn(List.of(sampleOrder()));

        mockMvc.perform(get("/api/orders"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(1))
            .andExpect(jsonPath("$[0].customerName").value("Alice"));
    }

    @Test
    void getOrder_returns200() throws Exception {
        when(orderService.getOrder(1L)).thenReturn(sampleOrder());

        mockMvc.perform(get("/api/orders/1"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.id").value(1));
    }

    @Test
    void placeOrder_returns201WithOrder() throws Exception {
        PlaceOrderRequest req = new PlaceOrderRequest("Alice", 1L, 1L, List.of(), "3:00 PM");
        when(orderService.placeOrder(any())).thenReturn(sampleOrder());

        mockMvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.customerName").value("Alice"));
    }

    @Test
    void placeOrder_withMissingName_returns400() throws Exception {
        PlaceOrderRequest req = new PlaceOrderRequest("", 1L, 1L, List.of(), "3:00 PM");

        mockMvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
            .andExpect(status().isBadRequest());
    }

    @Test
    void completeOrder_returns200() throws Exception {
        when(orderService.completeOrder(1L)).thenReturn(sampleOrder());

        mockMvc.perform(put("/api/orders/1/complete"))
            .andExpect(status().isOk());
    }

    @Test
    void cancelOrder_returns204() throws Exception {
        doNothing().when(orderService).cancelOrder(1L);

        mockMvc.perform(delete("/api/orders/1"))
            .andExpect(status().isNoContent());
    }

    @Test
    void getQueueStatus_returns200() throws Exception {
        when(orderService.getQueueStatus()).thenReturn(new QueueStatusResponse(3L, 7L, 5));

        mockMvc.perform(get("/api/orders/queue/status"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.pendingCount").value(3))
            .andExpect(jsonPath("$.completedToday").value(7));
    }
}
