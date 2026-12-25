package com.chalabi.pixelstore.controller;

import com.chalabi.pixelstore.service.ExternalProductService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
public class ExternalProductController {

    private final ExternalProductService service;

    public ExternalProductController(
            ExternalProductService service) {

        this.service = service;
    }

    @GetMapping("/api/external-products")
    public ResponseEntity<?> getExternalProducts() {

        var products = service.getExternalProducts();

        if (products.isEmpty()) {

            return ResponseEntity.status(503).body(
                    Map.of(
                            "message",
                            "Aslan Tech is temporarily unavailable."
                    )
            );
        }

        return ResponseEntity.ok(products.get());
    }
}