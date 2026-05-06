package com.dermasync.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(name = "user_profiles")
public class UserProfile {
    @Id
    private Integer id;

    @OneToOne
    @MapsId
    @JoinColumn(name = "user_id")
    private User user;

    private String gender;
    
    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @ManyToOne
    @JoinColumn(name = "skin_type_id")
    private SkinType skinType;

    @Column(columnDefinition = "TEXT")
    private String allergies;

    // Getter & Setter
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
}