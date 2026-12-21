package com.teamProject.dealBridge.listing.controller;

import com.teamProject.dealBridge.listing.dto.ListingCreateRequest;
import com.teamProject.dealBridge.listing.dto.ListingUpdateRequest;
import com.teamProject.dealBridge.listing.dto.ListingVisibilityRequest;
import com.teamProject.dealBridge.listing.dto.ListingResponse;
import com.teamProject.dealBridge.listing.service.ListingService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/** 담당 C | 거래 품목 Controller */
@RestController
@RequestMapping("/api/listings")
public class ListingController {

    private final ListingService listingService;

    // 생성자 주입
    public ListingController(
            ListingService listingService
    ) {
        this.listingService = listingService;
    }

    // 1. 내 거래 품목 전체 조회
    @GetMapping("/me")
    public List<ListingResponse> getMyListings(
            Principal principal
    ) {
        return listingService.getMyListings(principal);
    }

    // 2. 거래 품목 등록
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ListingResponse createListing(
            Principal principal,
            @Valid @RequestBody ListingCreateRequest request
    ) {
        return listingService.createListing(
                principal,
                request
        );
    }

    // 3. 거래 품목 수정
    @PutMapping("/{id}")
    public ListingResponse updateListing(
            Principal principal,
            @PathVariable Long id,
            @Valid @RequestBody ListingUpdateRequest request
    ) {
        return listingService.updateListing(
                principal,
                id,
                request
        );
    }

    // 4. 거래 품목 삭제
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteListing(
            Principal principal,
            @PathVariable Long id
    ) {
        listingService.deleteListing(
                principal,
                id
        );
    }

    // 5. 거래 품목 공개 여부 변경
    @PatchMapping("/{id}/visibility")
    public ListingResponse updateVisibility(
            Principal principal,
            @PathVariable Long id,
            @Valid @RequestBody ListingVisibilityRequest request
    ) {
        return listingService.updateVisibility(
                principal,
                id,
                request
        );
    }
}
