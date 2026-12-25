package com.chalabi.pixelstore.service;

import com.chalabi.pixelstore.model.Product;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@Service
public class ExternalProductService {

    private final RestClient restClient;
    private final String partnerApiUrl;

    public ExternalProductService(
            @Value("${partner.api.url}") String partnerApiUrl) {

        this.partnerApiUrl = partnerApiUrl;

        SimpleClientHttpRequestFactory factory =
                new SimpleClientHttpRequestFactory();

        factory.setConnectTimeout(3000);
        factory.setReadTimeout(3000);

        this.restClient = RestClient.builder()
                .requestFactory(factory)
                .build();
    }

    public Optional<List<Product>> getExternalProducts() {

        try {

            Product[] products = restClient.get()
                    .uri(partnerApiUrl)
                    .retrieve()
                    .body(Product[].class);

            if (products == null) {
                return Optional.empty();
            }

            return Optional.of(Arrays.asList(products));

        } catch (RestClientException e) {
            return Optional.empty();
        }
    }
}