package com.dermasync.backend.controller;

import com.dermasync.backend.entity.OrderTransaction;
import com.dermasync.backend.entity.Product;
import com.dermasync.backend.repository.OrderTransactionRepository;
import com.dermasync.backend.repository.ProductRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*")
public class OrderController {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private OrderTransactionRepository orderTransactionRepository;

    @PostMapping("/checkout")
    @Transactional
    public Map<String, String> processCheckout(@RequestBody Map<String, Object> payload) {
        
        Integer userId = Integer.valueOf(payload.get("userId").toString());
        Double totalAmount = Double.valueOf(payload.get("totalAmount").toString());
        List<Map<String, Object>> cartItems = (List<Map<String, Object>>) payload.get("items");

        StringBuilder summaryBuilder = new StringBuilder();

        for (Map<String, Object> item : cartItems) {
            Integer productId = Integer.valueOf(item.get("productId").toString());
            Integer quantity = Integer.valueOf(item.get("quantity").toString());
            String name = item.get("name").toString();

            Product p = productRepository.findById(productId)
                    .orElseThrow(() -> new RuntimeException("Produk tidak ditemukan"));

            if (p.getStock() < quantity) {
                throw new RuntimeException("Stok tidak mencukupi untuk: " + p.getName());
            }

            p.setStock(p.getStock() - quantity);
            productRepository.save(p);

            summaryBuilder.append(quantity).append("x ").append(name).append(", ");
        }

        // Simpan Bukti Transaksi
        OrderTransaction order = new OrderTransaction();
        order.setUserId(userId);
        order.setTotalAmount(totalAmount);
        
        // Hapus koma terakhir
        String summary = summaryBuilder.toString();
        if(summary.endsWith(", ")) { summary = summary.substring(0, summary.length() - 2); }
        
        order.setItemsSummary(summary);
        order.setOrderDate(LocalDateTime.now());
        orderTransactionRepository.save(order);
        
        Map<String, String> response = new HashMap<>();
        response.put("message", "Checkout berhasil diproses, stok telah dikurangi dan riwayat dicatat.");
        return response;
    }

    // Endpoint untuk Admin melihat semua transaksi
    @GetMapping("/history")
    public List<OrderTransaction> getAllHistory() {
        return orderTransactionRepository.findAllByOrderByOrderDateDesc();
    }
}