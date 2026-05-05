package com.icecreamshop.repository;

import com.icecreamshop.model.entity.OrderEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<OrderEntity, Long> {
    List<OrderEntity> findByCompleted(boolean completed);
    long countByCompleted(boolean completed);
}
