package com.dermasync.backend.repository;

import com.dermasync.backend.entity.ChatSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatSessionRepository extends JpaRepository<ChatSession, Integer> {
    // Fungsi ajaib untuk mencari semua riwayat chat milik satu user tertentu
    List<ChatSession> findByUserId(Integer userId);
}