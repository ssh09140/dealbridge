package com.teamProject.dealBridge.listing.entity;

import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.catalog.entity.Item;
import jakarta.persistence.*;

import java.time.LocalDateTime;

/** 담당 C | 거래 품목 Entity */
@Entity
@Table(name = "listings")
public class Listing {

    // 거래 품목 PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    // 업체 FK (N:1)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "business_id", nullable = false)
    private Business business;

    // 표준 품목 FK (N:1)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    // 거래 유형
    @Column(name = "listing_type")
    private String listingType;

    // 품목명
    @Column(name = "title")
    private String title;

    // 품목 설명
    @Column(name = "description")
    private String description;

    // 납품 방식 (NULL 허용)
    @Column(name = "delivery_type", nullable = true)
    private String deliveryType;

    // 활성화 여부
    @Column(name = "is_active")
    private boolean active;

    // 등록 시간
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // 수정 시간
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    void createdAt() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = this.createdAt;
    }

    @PreUpdate
    void updatedAt() {
        this.updatedAt = LocalDateTime.now();
    }

    protected Listing() {}

    // 생성자
    public Listing(
            Business business,
            Item item,
            String listingType,
            String title,
            String description,
            String deliveryType,
            boolean active
    ) {
        this.business = business;
        this.item = item;
        this.listingType = listingType;
        this.title = title;
        this.description = description;
        this.deliveryType = deliveryType;
        this.active = active;
    }

    // 거래 품목 수정
    public void update(
            Item item,
            String listingType,
            String title,
            String description,
            String deliveryType,
            boolean active
    ) {
        this.item = item;
        this.listingType = listingType;
        this.title = title;
        this.description = description;
        this.deliveryType = deliveryType;
        this.active = active;
    }

    // 공개 여부 변경
    public void updateVisibility(boolean active) {
        this.active = active;
    }

    // Getter
    public Long getId() {
        return id;
    }

    public Business getBusiness() {
        return business;
    }

    public Item getItem() {
        return item;
    }

    public String getListingType() {
        return listingType;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public String getDeliveryType() {
        return deliveryType;
    }

    public boolean isActive() {
        return active;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}