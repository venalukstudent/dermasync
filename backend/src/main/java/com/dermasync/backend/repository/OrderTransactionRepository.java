package com.dermasync.backend.repository;

import com.dermasync.backend.entity.OrderTransaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderTransactionRepository extends JpaRepository<OrderTransaction, Integer> {
    // Mengambil data dari yang paling baru
    List<OrderTransaction> findAllByOrderByOrderDateDesc();
}