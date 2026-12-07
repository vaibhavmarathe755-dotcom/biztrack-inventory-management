package com.biztrack;

import java.math.BigDecimal;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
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
@RequestMapping("/api/purchases")
@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"}, allowCredentials = "true")
public class Purchasecontroller {

    private final Purchaserepo purchaserepo;
    private final Productrepo productrepo;
    private final Supplierrepo supplierrepo;

    public Purchasecontroller(Purchaserepo purchaserepo, Productrepo productrepo, Supplierrepo supplierrepo) {
        this.purchaserepo = purchaserepo;
        this.productrepo = productrepo;
        this.supplierrepo = supplierrepo;
    }

    @GetMapping
    public List<Purchase> getAllPurchases() {
        return purchaserepo.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Transactional
    public Purchase addPurchase(@Valid @RequestBody PurchaseRequest request) {
        Product product = productrepo.findById(request.productId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
        Supplier supplier = supplierrepo.findById(request.supplierId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supplier not found"));

        product.setQuantity(product.getQuantity() + request.quantity());
        productrepo.save(product);
        return purchaserepo.save(new Purchase(product, supplier, request.quantity(), request.unitCost()));
    }

    public record PurchaseRequest(@NotNull Long productId, @NotNull Long supplierId,
                                  @NotNull @Positive Integer quantity,
                                  @NotNull @DecimalMin("0.0") BigDecimal unitCost) {}
}
