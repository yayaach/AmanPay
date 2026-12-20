package com.amanpay.web;

import com.amanpay.model.User;
import com.amanpay.service.ProductService;
import com.amanpay.web.Dto.ProductDto;
import com.amanpay.web.Dto.ProductRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService products;

    @GetMapping
    public List<ProductDto> search(@AuthenticationPrincipal User user,
                                   @RequestParam(required = false) String q) {
        return products.search(user, q);
    }

    @GetMapping("/mine")
    public List<ProductDto> mine(@AuthenticationPrincipal User user) {
        return products.mine(user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDto create(@AuthenticationPrincipal User user, @Valid @RequestBody ProductRequest request) {
        return products.create(user, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal User user, @PathVariable Long id) {
        products.delete(user, id);
    }
}
