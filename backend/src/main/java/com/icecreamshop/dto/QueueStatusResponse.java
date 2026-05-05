package com.icecreamshop.dto;

public record QueueStatusResponse(
        long pendingCount,
        long completedToday,
        int nextOrderPrepTime
) {}
