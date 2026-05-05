package com.icecreamshop.service;

import com.icecreamshop.dto.*;
import com.icecreamshop.exception.*;
import com.icecreamshop.model.entity.*;
import com.icecreamshop.repository.*;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class OrderService {

    private final OrderRepository orderRepository;
    private final FlavorRepository flavorRepository;
    private final ToppingRepository toppingRepository;
    private final SizeRepository sizeRepository;
    private final SimpMessagingTemplate messagingTemplate;

    public OrderService(OrderRepository orderRepository,
                        FlavorRepository flavorRepository,
                        ToppingRepository toppingRepository,
                        SizeRepository sizeRepository,
                        SimpMessagingTemplate messagingTemplate) {
        this.orderRepository = orderRepository;
        this.flavorRepository = flavorRepository;
        this.toppingRepository = toppingRepository;
        this.sizeRepository = sizeRepository;
        this.messagingTemplate = messagingTemplate;
    }

    public List<OrderResponse> getOrders(Optional<Boolean> completed) {
        List<OrderEntity> orders = completed
            .map(orderRepository::findByCompleted)
            .orElseGet(orderRepository::findAll);
        return orders.stream().map(OrderResponse::from).toList();
    }

    public OrderResponse getOrder(Long id) {
        return orderRepository.findById(id)
            .map(OrderResponse::from)
            .orElseThrow(() -> new OrderNotFoundException(id));
    }

    public OrderResponse placeOrder(PlaceOrderRequest req) {
        FlavorEntity flavor = flavorRepository.findById(req.flavorId())
            .orElseThrow(() -> new MenuItemNotFoundException("Flavor", req.flavorId()));
        SizeEntity size = sizeRepository.findById(req.sizeId())
            .orElseThrow(() -> new MenuItemNotFoundException("Size", req.sizeId()));

        List<Long> toppingIds = req.toppingIds() != null ? req.toppingIds() : List.of();
        List<ToppingEntity> toppings = toppingRepository.findAllById(toppingIds);

        int prepTime = 5 + (toppings.size() * 2);

        OrderEntity order = new OrderEntity();
        order.setCustomerName(req.customerName());
        order.setFlavor(flavor);
        order.setSize(size);
        order.setToppings(toppings);
        order.setPickupTime(req.pickupTime());
        order.setEstimatedPrepTime(prepTime);
        order.setCompleted(false);

        OrderEntity saved = orderRepository.save(order);
        OrderResponse response = OrderResponse.from(saved);
        messagingTemplate.convertAndSend("/topic/orders", OrderStatusUpdate.placed(response));
        return response;
    }

    public OrderResponse completeOrder(Long id) {
        OrderEntity order = orderRepository.findById(id)
            .orElseThrow(() -> new OrderNotFoundException(id));
        order.setCompleted(true);
        OrderEntity saved = orderRepository.save(order);
        OrderResponse response = OrderResponse.from(saved);
        messagingTemplate.convertAndSend("/topic/orders", OrderStatusUpdate.completed(response));
        return response;
    }

    public void cancelOrder(Long id) {
        if (!orderRepository.existsById(id)) throw new OrderNotFoundException(id);
        orderRepository.deleteById(id);
        messagingTemplate.convertAndSend("/topic/orders", OrderStatusUpdate.cancelled(id));
    }

    public QueueStatusResponse getQueueStatus() {
        long pending = orderRepository.countByCompleted(false);
        long completed = orderRepository.countByCompleted(true);
        List<OrderEntity> pendingOrders = orderRepository.findByCompleted(false);
        int nextPrepTime = pendingOrders.isEmpty() ? 0 : pendingOrders.get(0).getEstimatedPrepTime();
        return new QueueStatusResponse(pending, completed, nextPrepTime);
    }
}
