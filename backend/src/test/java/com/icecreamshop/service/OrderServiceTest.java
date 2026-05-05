package com.icecreamshop.service;

import com.icecreamshop.dto.*;
import com.icecreamshop.exception.*;
import com.icecreamshop.model.entity.*;
import com.icecreamshop.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.*;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.simp.SimpMessagingTemplate;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class OrderServiceTest {

    @Mock OrderRepository orderRepository;
    @Mock FlavorRepository flavorRepository;
    @Mock ToppingRepository toppingRepository;
    @Mock SizeRepository sizeRepository;
    @Mock SimpMessagingTemplate messagingTemplate;
    @InjectMocks OrderService orderService;

    private FlavorEntity vanilla() { return new FlavorEntity(1L, "Vanilla", 3.50, true); }
    private SizeEntity small() { return new SizeEntity(1L, "Small", 1.0); }

    @Test
    void placeOrder_createsAndBroadcastsOrder() {
        PlaceOrderRequest req = new PlaceOrderRequest("Alice", 1L, 1L, List.of(), "3:00 PM");
        FlavorEntity flavor = vanilla();
        SizeEntity size = small();

        when(flavorRepository.findById(1L)).thenReturn(Optional.of(flavor));
        when(sizeRepository.findById(1L)).thenReturn(Optional.of(size));
        when(toppingRepository.findAllById(List.of())).thenReturn(List.of());

        OrderEntity saved = new OrderEntity();
        saved.setId(1L);
        saved.setCustomerName("Alice");
        saved.setFlavor(flavor);
        saved.setSize(size);
        saved.setToppings(List.of());
        saved.setPickupTime("3:00 PM");
        saved.setEstimatedPrepTime(5);
        when(orderRepository.save(any())).thenReturn(saved);

        OrderResponse result = orderService.placeOrder(req);

        assertThat(result.customerName()).isEqualTo("Alice");
        verify(messagingTemplate).convertAndSend(eq("/topic/orders"), any(OrderStatusUpdate.class));
    }

    @Test
    void placeOrder_withUnknownFlavor_throwsMenuItemNotFoundException() {
        PlaceOrderRequest req = new PlaceOrderRequest("Alice", 99L, 1L, List.of(), "3:00 PM");
        when(flavorRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> orderService.placeOrder(req))
            .isInstanceOf(MenuItemNotFoundException.class);
    }

    @Test
    void completeOrder_marksCompletedAndBroadcasts() {
        FlavorEntity flavor = vanilla();
        SizeEntity size = small();
        OrderEntity order = new OrderEntity();
        order.setId(1L);
        order.setFlavor(flavor);
        order.setSize(size);
        order.setToppings(List.of());
        order.setCustomerName("Bob");
        order.setPickupTime("4:00 PM");
        order.setCompleted(false);

        when(orderRepository.findById(1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any())).thenReturn(order);

        OrderResponse result = orderService.completeOrder(1L);

        assertThat(order.isCompleted()).isTrue();
        verify(messagingTemplate).convertAndSend(eq("/topic/orders"), any(OrderStatusUpdate.class));
    }

    @Test
    void completeOrder_withUnknownId_throwsOrderNotFoundException() {
        when(orderRepository.findById(99L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> orderService.completeOrder(99L))
            .isInstanceOf(OrderNotFoundException.class);
    }

    @Test
    void cancelOrder_deletesAndBroadcasts() {
        when(orderRepository.existsById(1L)).thenReturn(true);

        orderService.cancelOrder(1L);

        verify(orderRepository).deleteById(1L);
        verify(messagingTemplate).convertAndSend(eq("/topic/orders"), any(OrderStatusUpdate.class));
    }

    @Test
    void getQueueStatus_returnsCorrectCounts() {
        when(orderRepository.countByCompleted(false)).thenReturn(3L);
        when(orderRepository.countByCompleted(true)).thenReturn(7L);
        when(orderRepository.findByCompleted(false)).thenReturn(List.of());

        QueueStatusResponse status = orderService.getQueueStatus();

        assertThat(status.pendingCount()).isEqualTo(3);
        assertThat(status.completedToday()).isEqualTo(7);
        assertThat(status.nextOrderPrepTime()).isEqualTo(0);
    }
}
