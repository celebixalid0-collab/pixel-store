package com.chalabi.pixelstore.repository;

import com.chalabi.pixelstore.model.Product;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository
        extends JpaRepository<Product, Long> {

}