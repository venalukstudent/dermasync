package com.dermasync.backend.controller;

import com.dermasync.backend.entity.Product;
import com.dermasync.backend.repository.ProductRepository;
import com.dermasync.backend.repository.UserRepository;
import com.dermasync.backend.repository.MessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired private ProductRepository productRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private MessageRepository messageRepository;

    // --- DASHBOARD STATS ---
    @GetMapping("/dashboard-stats")
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userRepository.count());
        stats.put("totalProducts", productRepository.count());
        stats.put("totalChats", messageRepository.count());
        return stats;
    }

    // --- CRUD PRODUK ---
    @GetMapping("/products")
    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    // Menggunakan langsung objek Product
    @PostMapping("/products")
    public Product addProduct(@RequestBody Product product) {
        // Keamanan tambahan: Jika frontend tidak mengirim stok (kosong), set ke 0
        if (product.getStock() == null) {
            product.setStock(0);
        }
        return productRepository.save(product);
    }

    // --- FITUR EDIT PRODUK ---
    @PutMapping("/products/{id}")
    public Product updateProduct(@PathVariable Integer id, @RequestBody Product updatedProduct) {
        Product existingProduct = productRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Produk tidak ditemukan"));
        
        // Memperbarui data yang sudah ada di database
        existingProduct.setName(updatedProduct.getName());
        existingProduct.setPrice(updatedProduct.getPrice());
        existingProduct.setDescription(updatedProduct.getDescription());
        
        // TAMBAHAN: Update stok barang saat diedit oleh Admin
        if (updatedProduct.getStock() != null) {
            existingProduct.setStock(updatedProduct.getStock());
        }
        
        return productRepository.save(existingProduct);
    }

    @DeleteMapping("/products/{id}")
    public void deleteProduct(@PathVariable Integer id) {
        productRepository.deleteById(id);
    }
}