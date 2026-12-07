package com.biztrack;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

@Entity

	@Table(name = "products")
	public class Product {

	    @Id
	    @GeneratedValue(strategy = GenerationType.IDENTITY)
	    private Long id;

	    @NotBlank
	    @Column(nullable = false)
	    private String name;

	    @NotBlank
	    @Column(nullable = false, unique = true)
	    private String sku;

	    @NotNull
	    @DecimalMin("0.0")
	    @Column(nullable = false)
	    private BigDecimal price;

	    @NotNull
	    @Min(0)
	    @Column(nullable = false)
	    private Integer quantity;

	    @ManyToOne
	    @JoinColumn(name = "category_id")
	    private Category category;

	    // Nullable to keep existing database rows active after Hibernate adds this column.
	    @Column(name = "archived")
	    private Boolean archived = false;

	    public Product() {}

	    public Long getId() {
	        return id;
	    }

	    public String getName() {
	        return name;
	    }

	    public void setName(String name) {
	        this.name = name;
	    }

	    public String getSku() {
	        return sku;
	    }

	    public void setSku(String sku) {
	        this.sku = sku;
	    }

	    public BigDecimal getPrice() {
	        return price;
	    }

	    public void setPrice(BigDecimal price) {
	        this.price = price;
	    }

	    public Integer getQuantity() {
	        return quantity;
	    }

	    public void setQuantity(Integer quantity) {
	        this.quantity = quantity;
	    }

	    public Category getCategory() {
	        return category;
	    }

	    public void setCategory(Category category) {
	        this.category = category;
	    }

	    public Boolean getArchived() {
	        return archived != null && archived;
	    }

	    public void setArchived(Boolean archived) {
	        this.archived = archived;
	    }
	}


