package com.dermasync.backend.controller;

import com.dermasync.backend.entity.User;
import com.dermasync.backend.entity.Role;
import com.dermasync.backend.repository.UserRepository;
import com.dermasync.backend.repository.RoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    // --- ENDPOINT REGISTRASI ---
    @PostMapping("/register")
    public User registerUser(@RequestBody Map<String, String> payload) {
        if (userRepository.findByUsername(payload.get("username")).isPresent()) {
            throw new RuntimeException("Username sudah digunakan!");
        }

        User newUser = new User();
        newUser.setFullName(payload.get("fullName"));
        newUser.setEmail(payload.get("email"));
        newUser.setUsername(payload.get("username"));
        newUser.setPassword(passwordEncoder.encode(payload.get("password")));

        Role userRole = roleRepository.findByName("USER")
                .orElseThrow(() -> new RuntimeException("Role USER tidak ditemukan."));
        newUser.setRole(userRole);

        return userRepository.save(newUser);
    }

    // --- ENDPOINT LOGIN (BARU) ---
    @PostMapping("/login")
    public User loginUser(@RequestBody Map<String, String> payload) {
        String username = payload.get("username");
        String password = payload.get("password");

        // 1. Cari user berdasarkan username
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User tidak ditemukan"));

        // 2. Cek apakah password cocok (menggunakan matches karena password di-hash)
        if (passwordEncoder.matches(password, user.getPassword())) {
            return user; // Berhasil login
        } else {
            throw new RuntimeException("Password salah!");
        }
    }
}