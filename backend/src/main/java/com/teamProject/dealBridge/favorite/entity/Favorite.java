package com.teamProject.dealBridge.favorite.entity;

import com.teamProject.dealBridge.auth.entity.User;
import com.teamProject.dealBridge.business.entity.Business;
import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "favorites", uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "business_id"}))
public class Favorite {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // user FK (N:1)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    // business FK (N:1)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "business_id", nullable = false)
    private Business business;

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected Favorite(){}

    public Favorite(User user, Business business) {
        this.user = user;
        this.business = business;
    }

    public Long getId() {return id;}
    public User getUser() {return user;}
    public Business getBusiness() {return business;}
    public LocalDateTime getCreatedAt() {return createdAt;}

    @PrePersist
    private void setCreatedAt(){
        createdAt = LocalDateTime.now();
    }
}
