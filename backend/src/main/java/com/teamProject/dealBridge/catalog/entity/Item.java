package com.teamProject.dealBridge.catalog.entity;

import jakarta.persistence.*;

/** 담당 C | 표준 품목 Entity */
@Entity
@Table(
        name = "items",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"category_id", "name"}
                )
        }
)
public class Item {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 카테고리 FK (N:1)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "category_id", nullable = false)
    private Category category;

    // 표준 품목명
    @Column(nullable = false, length = 100)
    private String name;

    protected Item() {}
    public Item(Category category, String name) {
        this.category = category;
        this.name = name;
    }
    // 추가: 표준 품목명 수정
    public void updateName(String name) {
        this.name = name;
    }

    public Long getId() {
        return id;
    }

    public Category getCategory() {
        return category;
    }

    public String getName() {
        return name;
    }


}
