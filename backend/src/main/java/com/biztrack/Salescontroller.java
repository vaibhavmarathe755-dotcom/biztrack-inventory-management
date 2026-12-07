package com.biztrack;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/sales")
@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"}, allowCredentials = "true")
public class Salescontroller {

    private final Salerepo salerepo;
    private final Productrepo productrepo;

    public Salescontroller(Salerepo salerepo, Productrepo productrepo) {
        this.salerepo = salerepo;
        this.productrepo = productrepo;
    }

    @GetMapping
    public List<Sale> getAllSales() {
        return salerepo.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Sale addSale(@Valid @RequestBody SaleRequest request) {
        Product product = productrepo.findById(request.productId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        if (product.getQuantity() < request.quantity()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Not enough stock for this sale");
        }

        product.setQuantity(product.getQuantity() - request.quantity());
        productrepo.save(product);
        return salerepo.save(new Sale(product, request.quantity(), product.getPrice()));
    }

    public record SaleRequest(@NotNull Long productId, @NotNull @Positive Integer quantity) {}
}
