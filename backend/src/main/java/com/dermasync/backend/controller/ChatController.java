package com.dermasync.backend.controller;

import com.dermasync.backend.entity.ChatSession;
import com.dermasync.backend.entity.Message;
import com.dermasync.backend.entity.Product;
import com.dermasync.backend.entity.User;
import com.dermasync.backend.entity.Article;
import com.dermasync.backend.repository.ChatSessionRepository;
import com.dermasync.backend.repository.MessageRepository;
import com.dermasync.backend.repository.ProductRepository;
import com.dermasync.backend.repository.UserRepository;
import com.dermasync.backend.repository.ArticleRepository;
import com.dermasync.backend.service.GeminiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/chat")
@CrossOrigin(origins = "*")
public class ChatController {

    @Autowired
    private ChatSessionRepository chatSessionRepository;

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private ArticleRepository articleRepository;

    @Autowired
    private GeminiService geminiService;

    @PostMapping("/sessions")
    public ChatSession createSession(@RequestBody Map<String, Integer> payload) {
        Integer userId = payload.get("userId");
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new RuntimeException("Error: User tidak ditemukan."));

        ChatSession newSession = new ChatSession();
        newSession.setUser(user);
        newSession.setTitle("Konsultasi Skincare Baru");
        return chatSessionRepository.save(newSession);
    }

    @GetMapping("/sessions/user/{userId}")
    public List<ChatSession> getUserSessions(@PathVariable Integer userId) {
        return chatSessionRepository.findByUserId(userId);
    }

    @GetMapping("/sessions/{sessionId}/messages")
    public List<Message> getSessionMessages(@PathVariable Integer sessionId) {
        return messageRepository.findBySessionId(sessionId);
    }

    @PostMapping("/sessions/{sessionId}/messages")
    public Message sendMessage(@PathVariable Integer sessionId, @RequestBody Message incomingMessage) {
        ChatSession session = chatSessionRepository.findById(sessionId)
            .orElseThrow(() -> new RuntimeException("Error: Sesi chat tidak ditemukan."));

        incomingMessage.setSession(session);
        incomingMessage.setSender("USER");
        messageRepository.save(incomingMessage);

        // ==========================================
        // 1. Ambil Katalog Produk, Harga, & STOK TERSEDIA
        // ==========================================
        List<Product> productList = productRepository.findAll();
        StringBuilder catalogBuilder = new StringBuilder();
        for (Product p : productList) {
            // HANYA injeksi produk yang stoknya lebih dari 0
            if (p.getStock() != null && p.getStock() > 0) {
                catalogBuilder.append("- ").append(p.getName())
                              .append(" (Harga Pasti: Rp ").append(p.getPrice().intValue())
                              .append(", Sisa Stok: ").append(p.getStock()).append(" Pcs)\n")
                              .append("  Fungsi: ").append(p.getDescription()).append("\n");
            }
        }

        // Antisipasi jika kebetulan semua stok habis
        if (catalogBuilder.length() == 0) {
            catalogBuilder.append("PENTING: SAAT INI SEMUA PRODUK SKINCARE SEDANG KOSONG/HABIS TERJUAL.\n");
        }

        // ==========================================
        // 2. Ambil Referensi Artikel Medis
        // ==========================================
        List<Article> articleList = articleRepository.findAll();
        StringBuilder articleBuilder = new StringBuilder();
        for (Article a : articleList) {
            articleBuilder.append("- Judul: ").append(a.getTitle()).append("\n")
                          .append("  Isi: ").append(a.getContent()).append("\n");
        }

        // ==========================================
        // 3. Susun Prompt Rahasia (Lebih Pintar dengan Stok)
        // ==========================================
        String promptSystem = "Kamu adalah asisten dokter kulit virtual dari klinik DermaSync. Tugasmu ramah, profesional, dan solutif.\n\n" +
                              "ATURAN MUTLAK KARYAWAN DERMASYNC:\n" +
                              "1. REKOMENDASI PRODUK & STOK: Jika user meminta saran produk, kamu HANYA boleh merekomendasikan dari list di bawah ini. Produk di bawah ini adalah produk yang STOKNYA MASIH ADA. Kamu WAJIB menyebutkan nominal harga dan sisa stoknya ke user agar mereka bisa segera ke keranjang.\n" +
                              "Katalog DermaSync (Tersedia Saat Ini):\n" + catalogBuilder.toString() + "\n" +
                              "2. EDUKASI PASIEN: Jika user bertanya soal masalah kulit, gunakan referensi artikel medis internal berikut untuk menjawabnya.\n" +
                              "Referensi Medis Internal:\n" + articleBuilder.toString() + "\n" +
                              "Keluhan User: " + incomingMessage.getContent();
        
        String aiAnswer = geminiService.getAiResponse(promptSystem);

        Message botMessage = new Message();
        botMessage.setSession(session);
        botMessage.setContent(aiAnswer);
        botMessage.setSender("BOT");
        
        return messageRepository.save(botMessage);
    }
}