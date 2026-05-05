package com.icecreamshop.model.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "orders")
public class OrderEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String customerName;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "flavor_id", nullable = false)
    private FlavorEntity flavor;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "order_toppings",
        joinColumns = @JoinColumn(name = "order_id"),
        inverseJoinColumns = @JoinColumn(name = "topping_id")
    )
    private List<ToppingEntity> toppings = new ArrayList<>();

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "size_id", nullable = false)
    private SizeEntity size;

    @Column(nullable = false)
    private String pickupTime;

    private boolean completed;
    private int estimatedPrepTime;

    @Column(nullable = false)
    private LocalDateTime placedAt = LocalDateTime.now();

    public double getTotalPrice() {
        if (flavor == null || size == null) {
            throw new IllegalStateException(
                "Cannot compute total price: flavor and size must be set");
        }
        double toppingTotal = toppings.stream().mapToDouble(ToppingEntity::getPrice).sum();
        return (flavor.getPrice() + toppingTotal) * size.getPriceMultiplier();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public FlavorEntity getFlavor() { return flavor; }
    public void setFlavor(FlavorEntity flavor) { this.flavor = flavor; }
    public List<ToppingEntity> getToppings() { return toppings; }
    public void setToppings(List<ToppingEntity> toppings) {
        this.toppings.clear();
        if (toppings != null) {
            this.toppings.addAll(toppings);
        }
    }
    public SizeEntity getSize() { return size; }
    public void setSize(SizeEntity size) { this.size = size; }
    public String getPickupTime() { return pickupTime; }
    public void setPickupTime(String pickupTime) { this.pickupTime = pickupTime; }
    public boolean isCompleted() { return completed; }
    public void setCompleted(boolean completed) { this.completed = completed; }
    public int getEstimatedPrepTime() { return estimatedPrepTime; }
    public void setEstimatedPrepTime(int estimatedPrepTime) { this.estimatedPrepTime = estimatedPrepTime; }
    public LocalDateTime getPlacedAt() { return placedAt; }
    public void setPlacedAt(LocalDateTime placedAt) { this.placedAt = placedAt; }
}
