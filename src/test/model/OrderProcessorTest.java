package model;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

/**
 * Unit tests for the OrderProcessor class (order state transitions).
 */
public class OrderProcessorTest {
    private OrderQueue queue;
    private OrderProcessor processor;
    private Order order1;
    private Order order2;
    private Flavor vanilla;
    private Size small;

    @BeforeEach
    void runBefore() {
        queue = new OrderQueue();
        processor = new OrderProcessor(queue);
        vanilla = new Flavor("Vanilla", 3.50);
        small = new Size("Small", 1.0);
        order1 = new Order("John", vanilla, small, "2:30 PM", 5);
        order2 = new Order("Jane", vanilla, small, "3:00 PM", 7);
    }

    @Test
    void testCompleteOrder() {
        queue.addOrder(order1);
        queue.addOrder(order2);

        processor.completeOrder(order1.getOrderId());
        assertEquals(1, queue.getPendingOrderCount());
        assertEquals(1, queue.getCompletedOrderCount());
        assertTrue(order1.isCompleted());
        assertFalse(order2.isCompleted());
    }

    @Test
    void testCancelOrder() {
        queue.addOrder(order1);
        queue.addOrder(order2);

        processor.cancelOrder(order1.getOrderId());
        assertEquals(1, queue.getPendingOrderCount());
        assertEquals(0, queue.getCompletedOrderCount());
        assertFalse(order1.isCompleted());
    }

    @Test
    void testCompleteNonExistentOrder() {
        queue.addOrder(order1);
        processor.completeOrder(999);
        assertEquals(1, queue.getPendingOrderCount());
        assertEquals(0, queue.getCompletedOrderCount());
    }

    @Test
    void testCancelNonExistentOrder() {
        queue.addOrder(order1);
        processor.cancelOrder(999);
        assertEquals(1, queue.getPendingOrderCount());
    }

    @Test
    void testCompleteAlreadyCompletedOrder() {
        queue.addOrder(order1);
        processor.completeOrder(order1.getOrderId());
        assertEquals(0, queue.getPendingOrderCount());
        assertEquals(1, queue.getCompletedOrderCount());

        // Second complete is a no-op since order is no longer in pending
        processor.completeOrder(order1.getOrderId());
        assertEquals(0, queue.getPendingOrderCount());
        assertEquals(1, queue.getCompletedOrderCount());
    }

    @Test
    void testCancelAlreadyCompletedOrder() {
        queue.addOrder(order1);
        processor.completeOrder(order1.getOrderId());
        assertEquals(0, queue.getPendingOrderCount());
        assertEquals(1, queue.getCompletedOrderCount());

        // Cancel is a no-op since order is no longer in pending
        processor.cancelOrder(order1.getOrderId());
        assertEquals(0, queue.getPendingOrderCount());
        assertEquals(1, queue.getCompletedOrderCount());
    }
}
