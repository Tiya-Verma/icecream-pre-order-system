package com.icecreamshop.exception;

public class MenuItemNotFoundException extends RuntimeException {
    public MenuItemNotFoundException(String type, Long id) {
        super(type + " not found: " + id);
    }
}
