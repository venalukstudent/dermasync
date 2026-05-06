package com.dermasync.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "messages")
public class Message {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    @Column(columnDefinition = "TEXT")
    private String content;

    private String sender; // Biasanya berisi "USER" atau "BOT"

    private LocalDateTime createdAt = LocalDateTime.now();

    // Relasi Banyak Pesan ke Satu Sesi Obrolan
    @ManyToOne
    @JoinColumn(name = "session_id")
    private ChatSession session;

    // =========================================
    // GETTERS & SETTERS
    // =========================================

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getSender() { return sender; }
    public void setSender(String sender) { this.sender = sender; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public ChatSession getSession() { return session; }
    public void setSession(ChatSession session) { this.session = session; }
}