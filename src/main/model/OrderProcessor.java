package model;

/**
 * Handles order state transitions (completion and cancellation).
 * Extracted from OrderQueue to satisfy the Single Responsibility Principle:
 * OrderQueue owns the collections; OrderProcessor owns state changes.
 */
public class OrderProcessor {
    private OrderQueue orderQueue;

    /**
     * REQUIRES: orderQueue is not null
     * EFFECTS: creates a processor backed by the given order queue
     */
    public OrderProcessor(OrderQueue orderQueue) {
        this.orderQueue = orderQueue;
    }

    /**
     * REQUIRES: orderId corresponds to an existing pending order
     * MODIFIES: orderQueue
     * EFFECTS: marks the order with given ID as completed and moves it to completed orders
     */
    public void completeOrder(int orderId) {
        Order order = orderQueue.findOrderById(orderId);
        if (order != null) {
            order.markCompleted();
            orderQueue.removePendingOrder(order);
            orderQueue.moveToCompleted(order);
        }
        EventLog.getInstance().logEvent(new Event("Order with ID " + orderId + " was completed."));
    }

    /**
     * REQUIRES: orderId corresponds to an existing pending order
     * MODIFIES: orderQueue
     * EFFECTS: removes the order with given ID from the pending queue
     */
    public void cancelOrder(int orderId) {
        Order order = orderQueue.findOrderById(orderId);
        if (order != null) {
            orderQueue.removePendingOrder(order);
        }
        EventLog.getInstance().logEvent(new Event("Order with ID " + orderId + " was cancelled."));
    }
}
