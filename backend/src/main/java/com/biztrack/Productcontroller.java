package com.biztrack;


	import com.biztrack.Product;

	import com.biztrack.Productrepo;
	import jakarta.validation.Valid;
	import org.springframework.http.HttpStatus;
	import org.springframework.web.bind.annotation.*;
	import org.springframework.web.server.ResponseStatusException;

	import java.util.List;

	@RestController
	@RequestMapping("/api/products")
	@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"}, allowCredentials = "true")
	public class Productcontroller  {

	    private final Productrepo productrepo;
	    private final Catrgoryrepo catrgoryrepo;

	    public Productcontroller(Productrepo productrepo, Catrgoryrepo catrgoryrepo) {
	        this.productrepo = productrepo;
	        this.catrgoryrepo = catrgoryrepo;
	    }

	    @GetMapping
	    public List<Product> getAllProducts() {
	        return productrepo.findActiveProducts();
	    }

	    @GetMapping("/archived")
	    public List<Product> getArchivedProducts() {
	        return productrepo.findByArchivedTrue();
	    }

	    @PostMapping
	    @ResponseStatus(HttpStatus.CREATED)
	    public Product addProduct(@Valid @RequestBody Product product) {
	        if (product.getCategory() != null) {
	            Long categoryId = product.getCategory().getId();
	            Category category = catrgoryrepo.findById(categoryId)
	                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
	            product.setCategory(category);
	        }
	        return productrepo.save(product);
	    }
	
	@PutMapping("/{id}")
	public Product updateProduct(
	        @PathVariable("id") Long id,
	        @Valid @RequestBody Product updatedProduct) {

	    Product product = productrepo.findById(id)
	            .orElseThrow(() -> new ResponseStatusException(
	                    HttpStatus.NOT_FOUND, "Product not found"));

	    product.setName(updatedProduct.getName());
	    product.setSku(updatedProduct.getSku());
	    product.setPrice(updatedProduct.getPrice());
	    product.setQuantity(updatedProduct.getQuantity());
	    if (updatedProduct.getCategory() != null) {
	        Long categoryId = updatedProduct.getCategory().getId();
	        Category category = catrgoryrepo.findById(categoryId)
	                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Category not found"));
	        product.setCategory(category);
	    } else {
	        product.setCategory(null);
	    }

	    return productrepo.save(product);
	}

	@DeleteMapping("/{id}")
	@ResponseStatus(HttpStatus.NO_CONTENT)
	public void archiveProduct(@PathVariable("id") Long id) {
	    Product product = productrepo.findById(id)
	            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
	    product.setArchived(true);
	    productrepo.save(product);
	}

	@PostMapping("/{id}/restore")
	public Product restoreProduct(@PathVariable("id") Long id) {
	    Product product = productrepo.findById(id)
	            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found"));
	    product.setArchived(false);
	    return productrepo.save(product);
	}
	}

