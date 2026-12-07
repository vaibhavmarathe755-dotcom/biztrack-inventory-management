package com.biztrack;


	import jakarta.validation.Valid;
	import org.springframework.http.HttpStatus;
	import org.springframework.web.bind.annotation.*;

	import java.util.List;

	@RestController
	@RequestMapping("/api/categories")
	@CrossOrigin(originPatterns = {"http://localhost:*", "http://127.0.0.1:*"}, allowCredentials = "true")
	public class Categorycontroller {

	    private final Catrgoryrepo Catrgoryrepo;

	    public Categorycontroller(Catrgoryrepo Catrgoryrepo) {
	        this.Catrgoryrepo = Catrgoryrepo;
	    }

	    @GetMapping
	    public List<Category> getAllCategories() {
	        return Catrgoryrepo.findAll();
	    }

	    @PostMapping
	    @ResponseStatus(HttpStatus.CREATED)
	    public Category addCategory(@Valid @RequestBody Category category) {
	        return Catrgoryrepo.save(category);
	    }
	}

