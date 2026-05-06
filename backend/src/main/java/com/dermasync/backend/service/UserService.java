package com.dermasync.backend.service;

import com.dermasync.backend.entity.User;
import com.dermasync.backend.entity.Role;
import com.dermasync.backend.repository.UserRepository;
import com.dermasync.backend.repository.RoleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder; // Tambahkan import ini
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private PasswordEncoder passwordEncoder; // Suntikkan encoder di sini

    public User registerNewUser(User user) {
        // 1. Enkripsi Password sebelum disimpan
        user.setPassword(passwordEncoder.encode(user.getPassword()));

        // 2. Set default role ke USER jika belum ada
        if (user.getRole() == null) {
            Role userRole = roleRepository.findByName("USER")
                .orElseThrow(() -> new RuntimeException("Error: Role USER tidak ditemukan."));
            user.setRole(userRole);
        }
        
        return userRepository.save(user);
    }
}