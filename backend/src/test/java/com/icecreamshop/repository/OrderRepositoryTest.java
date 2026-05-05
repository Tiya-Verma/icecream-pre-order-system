package com.icecreamshop.repository;

import com.icecreamshop.model.entity.*;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class OrderRepositoryTest {

    @Autowired OrderRepository orderRepository;
    @Autowired FlavorRepository flavorRepository;
    @Autowired SizeRepository sizeRepository;
    @Autowired ToppingRepository toppingRepository;

    private OrderEntity createOrder(boolean completed) {
        FlavorEntity flavor = flavorRepository.save(new FlavorEntity(null, "Vanilla", 3.50, true));
        SizeEntity size = sizeRepository.save(new SizeEntity(null, "Small", 1.0));
        OrderEntity order = new OrderEntity();
        order.setCustomerName("Test User");
        order.setFlavor(flavor);
        order.setSize(size);
        order.setPickupTime("3:00 PM");
        order.setEstimatedPrepTime(5);
        order.setCompleted(completed);
        return orderRepository.save(order);
    }

    @Test
    void findByCompleted_returnsOnlyMatchingOrders() {
        createOrder(false);
        createOrder(false);
        createOrder(true);

        List<OrderEntity> pending = orderRepository.findByCompleted(false);
        List<OrderEntity> completed = orderRepository.findByCompleted(true);

        assertThat(pending).hasSize(2);
        assertThat(completed).hasSize(1);
    }

    @Test
    void countByCompleted_returnsCorrectCount() {
        createOrder(false);
        createOrder(true);

        assertThat(orderRepository.countByCompleted(false)).isEqualTo(1);
        assertThat(orderRepository.countByCompleted(true)).isEqualTo(1);
    }
}
