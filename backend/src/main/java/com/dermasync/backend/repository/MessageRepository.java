package com.dermasync.backend.repository;

import com.dermasync.backend.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MessageRepository extends JpaRepository<Message, Integer> {
    // Fungsi ajaib untuk mengambil seluruh pesan di dalam satu sesi obrolan
    List<Message> findBySessionId(Integer sessionId);
}