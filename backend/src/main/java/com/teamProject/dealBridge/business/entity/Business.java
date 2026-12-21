package com.teamProject.dealBridge.business.entity;

import com.teamProject.dealBridge.auth.entity.User;
import com.teamProject.dealBridge.catalog.entity.Region;
import jakarta.persistence.*;

import java.time.LocalDateTime;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
@Entity
@Table(name = "businesses")
public class Business {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    // user FK (1:1)
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;


    // 사업자 번호
    @Column(nullable = false, length = 10, unique = true)
    private String businessNumber;

    // 지역 FK (N:1)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "region_code", nullable = false)
    private Region region;


    // 이름
    @Column(nullable = false, length = 150)
    private String name;

    //
    @Column(nullable = false, length = 100)
    private String industry;

    // 업체 설명
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    // 주소
    @Column(nullable = false, length = 255)
    private String address;


    // 전화번호
    @Column(nullable = false, length = 30)
    private String phone;


    // 이메일
    @Column(nullable = false, length = 255)
    private String contactEmail;


    // 업체 생성
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void createdAt() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = this.createdAt;
    }

    @Column(nullable = false)
    private LocalDateTime updatedAt;

    @PreUpdate
    void updatedAt() {
        updatedAt = LocalDateTime.now();
    }

    public void update(
            Region region,
            String name,
            String industry,
            String description,
            String address,
            String phone,
            String contactEmail) {
        this.region = region;
        this.name = name;
        this.industry = industry;
        this.description = description;
        this.address = address;
        this.phone = phone;
        this.contactEmail = contactEmail;
    }


    protected Business() {}

    // 생성자
    public Business(User user,
                    String businessNumber,
                    Region region,
                    String name,
                    String industry,
                    String description,
                    String address,
                    String phone,
                    String contactEmail) {
        this.user = user;
        this.businessNumber = businessNumber;
        this.region = region;
        this.name = name;
        this.industry = industry;
        this.description = description;
        this.address = address;
        this.phone = phone;
        this.contactEmail = contactEmail;
    }



    // Getter
    public Long getId() {return id;}
    public User getUser() {return user;}
    public String getBusinessNumber() {return businessNumber;}
    public Region getRegion() {return region;}
    public String getName() {return name;}
    public String getIndustry() {return industry;}
    public String getAddress() {return address;}
    public String getPhone() {return phone;}
    public String getContactEmail() {return contactEmail;}
    public String getDescription() {return description;}
    public LocalDateTime getCreatedAt() {return createdAt;}
    public LocalDateTime getUpdatedAt() {return updatedAt;}
}
