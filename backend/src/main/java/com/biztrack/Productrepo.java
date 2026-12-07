package com.biztrack;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface Productrepo extends JpaRepository<Product, Long> {

    boolean existsBySku(String sku);

    @Query("select p from Product p where p.archived = false or p.archived is null")
    java.util.List<Product> findActiveProducts();

    java.util.List<Product> findByArchivedTrue();

}
