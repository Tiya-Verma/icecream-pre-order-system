package com.icecreamshop.repository;

import com.icecreamshop.model.entity.ToppingEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ToppingRepository extends JpaRepository<ToppingEntity, Long> {}
