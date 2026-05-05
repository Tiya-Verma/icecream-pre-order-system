package com.icecreamshop.config;

import com.icecreamshop.model.entity.*;
import com.icecreamshop.repository.*;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements ApplicationRunner {

    private final FlavorRepository flavorRepository;
    private final ToppingRepository toppingRepository;
    private final SizeRepository sizeRepository;

    public DataInitializer(FlavorRepository flavorRepository,
                           ToppingRepository toppingRepository,
                           SizeRepository sizeRepository) {
        this.flavorRepository = flavorRepository;
        this.toppingRepository = toppingRepository;
        this.sizeRepository = sizeRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (flavorRepository.count() > 0) return; // already seeded

        flavorRepository.saveAll(java.util.List.of(
            new FlavorEntity(null, "Vanilla", 3.50, true),
            new FlavorEntity(null, "Chocolate", 4.00, true),
            new FlavorEntity(null, "Strawberry", 3.75, true),
            new FlavorEntity(null, "Mint Chocolate Chip", 4.25, true),
            new FlavorEntity(null, "Cookie Dough", 4.50, true)
        ));

        toppingRepository.saveAll(java.util.List.of(
            new ToppingEntity(null, "Sprinkles", 0.50, true),
            new ToppingEntity(null, "Marshmallow", 1.00, true),
            new ToppingEntity(null, "Chocolate Drizzle", 0.75, true),
            new ToppingEntity(null, "Berries", 0.25, true),
            new ToppingEntity(null, "Waffle", 0.50, true)
        ));

        sizeRepository.saveAll(java.util.List.of(
            new SizeEntity(null, "Small", 1.0),
            new SizeEntity(null, "Medium", 1.25),
            new SizeEntity(null, "Large", 1.5)
        ));
    }
}
