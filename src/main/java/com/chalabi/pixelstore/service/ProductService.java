package com.chalabi.pixelstore.service;

import com.chalabi.pixelstore.model.Product;
import com.chalabi.pixelstore.repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository repository;

    public ProductService(ProductRepository repository) {
        this.repository = repository;
    }

    public List<Product> getAllProducts() {
        return repository.findAll();
    }

    public Product getProductById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"));
    }

    @Transactional
    public Product createProduct(Product input) {
        Product product = new Product();
        copyFields(input, product);
        return repository.save(product);
    }

    @Transactional
    public Product updateProduct(Long id, Product input) {
        Product product = getProductById(id);
        copyFields(input, product);
        return repository.save(product);
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = getProductById(id);
        repository.delete(product);
    }

    private void copyFields(Product source, Product target) {
        target.setName(source.getName());
        target.setCategory(source.getCategory());
        target.setPrice(source.getPrice());
        target.setCurrency(source.getCurrency());
        target.setStock(source.getStock());
        target.setDescription(source.getDescription());
        target.setImageUrl(source.getImageUrl());
    }
}