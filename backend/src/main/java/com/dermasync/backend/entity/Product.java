package com.dermasync.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "products")
public class Product {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    private String name;

    @Column(columnDefinition = "TEXT")
    private String description;

    private Double price;

    // --- TAMBAHAN UNTUK FITUR INVENTARIS & CHECKOUT ---
    @Column(nullable = false)
    private Integer stock = 0; // Default stok adalah 0

    // Relasi Banyak Produk ke Satu Kategori
    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category;

    // Relasi Banyak Produk ke Satu Jenis Kulit
    @ManyToOne
    @JoinColumn(name = "skin_type_id")
    private SkinType skinType;

    // =========================================
    // GETTERS & SETTERS
    // =========================================

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Double getPrice() {
        return price;
    }

    public void setPrice(Double price) {
        this.price = price;
    }

    // --- GETTER & SETTER UNTUK STOCK ---
    public Integer getStock() {
        return stock;
    }

    public void setStock(Integer stock) {
        this.stock = stock;
    }

    public Category getCategory() {
        return category;
    }

    public void setCategory(Category category) {
        this.category = category;
    }

    public SkinType getSkinType() {
        return skinType;
    }

    public void setSkinType(SkinType skinType) {
        this.skinType = skinType;
    }
}