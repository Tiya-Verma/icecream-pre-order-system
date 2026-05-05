package com.icecreamshop.repository;

import com.icecreamshop.model.entity.FlavorEntity;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FlavorRepository extends JpaRepository<FlavorEntity, Long> {}
