package com.biztrack;

import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/suppliers")
@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"}, allowCredentials = "true")
public class Suppliercontroller {

    private final Supplierrepo supplierrepo;

    public Suppliercontroller(Supplierrepo supplierrepo) {
        this.supplierrepo = supplierrepo;
    }

    @GetMapping
    public List<Supplier> getAllSuppliers() {
        return supplierrepo.findAll();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Supplier addSupplier(@Valid @RequestBody Supplier supplier) {
        return supplierrepo.save(supplier);
    }

    @PutMapping("/{id}")
    public Supplier updateSupplier(@PathVariable("id") Long id, @Valid @RequestBody Supplier changes) {
        Supplier supplier = supplierrepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Supplier not found"));
        supplier.setCompanyName(changes.getCompanyName());
        supplier.setContactPerson(changes.getContactPerson());
        supplier.setPhone(changes.getPhone());
        supplier.setEmail(changes.getEmail());
        supplier.setAddress(changes.getAddress());
        return supplierrepo.save(supplier);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteSupplier(@PathVariable("id") Long id) {
        if (!supplierrepo.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Supplier not found");
        }
        supplierrepo.deleteById(id);
    }
}
