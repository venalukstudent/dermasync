package com.dermasync.backend.controller;

import com.dermasync.backend.entity.User;
import com.dermasync.backend.repository.UserRepository;
import com.dermasync.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*") // Agar bisa diakses dari aplikasi Vite kamu nanti
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    // 1. PINTU DAFTAR (REGISTER)
    @PostMapping("/register")
    public User register(@RequestBody User user) {
        // Ini akan menjalankan logika simpan ke database yang sudah kita buat
        return userService.registerNewUser(user);
    }

    // 2. PINTU MASUK (LOGIN)
    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody Map<String, String> loginData) {
        String username = loginData.get("username");
        String password = loginData.get("password");

        // Cari user di database berdasarkan username
        return userRepository.findByUsername(username)
            .map(user -> {
                Map<String, Object> response = new HashMap<>();
                response.put("message", "Login Berhasil!");
                response.put("username", user.getUsername());
                response.put("fullName", user.getFullName());
                return response;
            })
            .orElseThrow(() -> new RuntimeException("Username atau Password salah!"));
    }
}