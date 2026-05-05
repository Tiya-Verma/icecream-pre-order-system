package com.icecreamshop.model.entity;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

@DataJpaTest
class OrderEntityTest {

    @Autowired
    private TestEntityManager em;

    @Test
    void orderPersistsWithFlavorSizeAndToppings() {
        FlavorEntity flavor = new FlavorEntity(null, "Vanilla", 3.50, true);
        SizeEntity size = new SizeEntity(null, "Small", 1.0);
        ToppingEntity topping = new ToppingEntity(null, "Sprinkles", 0.50, true);

        em.persist(flavor);
        em.persist(size);
        em.persist(topping);

        OrderEntity order = new OrderEntity();
        order.setCustomerName("Alice");
        order.setFlavor(flavor);
        order.setSize(size);
        order.setToppings(List.of(topping));
        order.setPickupTime("3:00 PM");
        order.setEstimatedPrepTime(7);
        order.setCompleted(false);

        OrderEntity saved = em.persistAndFlush(order);
        em.clear();

        OrderEntity found = em.find(OrderEntity.class, saved.getId());
        assertThat(found.getCustomerName()).isEqualTo("Alice");
        assertThat(found.getFlavor().getName()).isEqualTo("Vanilla");
        assertThat(found.getToppings()).hasSize(1);
    }

    @Test
    void totalPriceCalculatedCorrectly() {
        FlavorEntity flavor = new FlavorEntity(null, "Chocolate", 4.00, true);
        SizeEntity size = new SizeEntity(null, "Large", 1.5);
        ToppingEntity t1 = new ToppingEntity(null, "Sprinkles", 0.50, true);
        ToppingEntity t2 = new ToppingEntity(null, "Berries", 0.25, true);

        em.persist(flavor);
        em.persist(size);
        em.persist(t1);
        em.persist(t2);

        OrderEntity order = new OrderEntity();
        order.setCustomerName("Bob");
        order.setFlavor(flavor);
        order.setSize(size);
        order.setToppings(List.of(t1, t2));
        order.setPickupTime("4:00 PM");
        order.setEstimatedPrepTime(9);
        order.setCompleted(false);

        // (4.00 + 0.50 + 0.25) * 1.5 = 7.125
        assertThat(order.getTotalPrice()).isEqualTo((4.00 + 0.50 + 0.25) * 1.5);
    }
}
