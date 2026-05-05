package model;

import java.util.Arrays;
import java.util.List;

/**
 * Central configuration for the ice cream shop menu.
 * Separates menu data from UI initialization logic.
 */
public class MenuConfig {

    private MenuConfig() {
        // Utility class — not instantiable
    }

    /**
     * EFFECTS: returns the default list of available flavors
     */
    public static List<Flavor> defaultFlavors() {
        return Arrays.asList(
                new Flavor("Vanilla", 3.50),
                new Flavor("Chocolate", 4.00),
                new Flavor("Strawberry", 3.75),
                new Flavor("Mint Chocolate Chip", 4.25),
                new Flavor("Cookie Dough", 4.50)
        );
    }

    /**
     * EFFECTS: returns the default list of available toppings
     */
    public static List<Topping> defaultToppings() {
        return Arrays.asList(
                new Topping("Sprinkles", 0.50),
                new Topping("Marshmallow", 1.00),
                new Topping("Chocolate Drizzle", 0.75),
                new Topping("Berries", 0.25),
                new Topping("Waffle", 0.50)
        );
    }

    /**
     * EFFECTS: returns the default list of available sizes
     */
    public static List<Size> defaultSizes() {
        return Arrays.asList(
                new Size("Small", 1.0),
                new Size("Medium", 1.25),
                new Size("Large", 1.5)
        );
    }
}
