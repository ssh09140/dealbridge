package com.teamProject.dealBridge.listing.entity;

import com.teamProject.dealBridge.catalog.entity.Region;
import jakarta.persistence.*;

/** 담당 C | 거래 품목별 취급 지역 Entity */
@Entity
@Table(
        name = "listing_regions",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"listing_id", "region_code"}
                )
        }
)
public class ListingRegion {

    // PK
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    // 거래 품목 FK (N:1)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "listing_id", nullable = false)
    private Listing listing;

    // 지역 FK (N:1)
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "region_code", nullable = false)
    private Region region;

    protected ListingRegion() {}

    // 생성자
    public ListingRegion(Listing listing, Region region) {
        this.listing = listing;
        this.region = region;
    }

    // Getter
    public Long getId() {
        return id;
    }

    public Listing getListing() {
        return listing;
    }

    public Region getRegion() {
        return region;
    }
}