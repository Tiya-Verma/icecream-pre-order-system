package com.icecreamshop.model.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "sizes")
public class SizeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private double priceMultiplier;

    public SizeEntity() {}

    public SizeEntity(Long id, String name, double priceMultiplier) {
        this.id = id; this.name = name; this.priceMultiplier = priceMultiplier;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public double getPriceMultiplier() { return priceMultiplier; }
    public void setPriceMultiplier(double priceMultiplier) { this.priceMultiplier = priceMultiplier; }
}
