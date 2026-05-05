package model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for the OrderQueue class (collection management only).
 * State-transition tests (completeOrder, cancelOrder) live in OrderProcessorTest.
 */
public class OrderQueueTest {
    private OrderQueue queue;
    private Order order1;
    private Order order2;
    private Flavor vanilla;
    private Size small;

    @BeforeEach
    void runBefore() {
        queue = new OrderQueue();
        vanilla = new Flavor("Vanilla", 3.50);
        small = new Size("Small", 1.0);
        order1 = new Order("John", vanilla, small, "2:30 PM", 5);
        order2 = new Order("Jane", vanilla, small, "3:00 PM", 7);
    }

    @Test
    void testConstructor() {
        assertEquals(0, queue.getPendingOrderCount());
        assertEquals(0, queue.getCompletedOrderCount());
        assertTrue(queue.isEmpty());
    }

    @Test
    void testAddOrder() {
        queue.addOrder(order1);
        assertEquals(1, queue.getPendingOrderCount());
        assertFalse(queue.isEmpty());

        queue.addOrder(order2);
        assertEquals(2, queue.getPendingOrderCount());
    }

    @Test
    void testGetPendingOrders() {
        queue.addOrder(order1);
        queue.addOrder(order2);

        assertEquals(2, queue.getPendingOrders().size());
        assertTrue(queue.getPendingOrders().contains(order1));
        assertTrue(queue.getPendingOrders().contains(order2));
    }

    @Test
    void testGetCompletedOrders() {
        order1.markCompleted();
        queue.addCompletedOrder(order1);

        assertEquals(1, queue.getCompletedOrders().size());
        assertTrue(queue.getCompletedOrders().contains(order1));
    }

    @Test
    void testAddCompletedOrder() {
        order1.markCompleted();
        queue.addCompletedOrder(order1);
        assertEquals(0, queue.getPendingOrderCount());
        assertEquals(1, queue.getCompletedOrderCount());
    }

    @Test
    void testFindOrderById() {
        queue.addOrder(order1);
        queue.addOrder(order2);

        assertEquals(order1, queue.findOrderById(order1.getOrderId()));
        assertEquals(order2, queue.findOrderById(order2.getOrderId()));
        assertNull(queue.findOrderById(999));
    }

    @Test
    void testGetNextOrderPrepTime() {
        assertEquals(0, queue.getNextOrderPrepTime());

        queue.addOrder(order1);
        assertEquals(5, queue.getNextOrderPrepTime());

        queue.addOrder(order2);
        assertEquals(5, queue.getNextOrderPrepTime()); // Still first order
    }

    @Test
    void testIsEmpty() {
        assertTrue(queue.isEmpty());
        queue.addOrder(order1);
        assertFalse(queue.isEmpty());
    }

    @Test
    void testToString() {
        String result = queue.toString();
        assertTrue(result.contains("Order Queue Status:"));
        assertTrue(result.contains("Pending Orders: 0"));
        assertTrue(result.contains("Completed Orders: 0"));

        queue.addOrder(order1);
        result = queue.toString();
        assertTrue(result.contains("Pending Orders: 1"));
        assertTrue(result.contains("Order #"));
        assertTrue(result.contains("John"));
    }
}
