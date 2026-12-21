package com.teamProject.dealBridge.listing.dto;

import com.teamProject.dealBridge.catalog.dto.ItemResponse;
import com.teamProject.dealBridge.listing.entity.Listing;

import java.time.LocalDateTime;
import java.util.List;

public record ListingResponse(

        Long id,
        Long businessId,
        Long itemId,
        ItemResponse item,
        String title,
        String listingType,
        List<String> regionCodes,
        String deliveryType,
        boolean active,
        String description,
        LocalDateTime createdAt,
        LocalDateTime updatedAt

) {

    public static ListingResponse from(
            Listing listing,
            List<String> regionCodes
    ) {

        ItemResponse itemResponse = new ItemResponse(
                listing.getItem().getId(),
                listing.getItem().getCategory().getId(),
                listing.getItem().getName()
        );

        return new ListingResponse(
                listing.getId(),
                listing.getBusiness().getId(),
                listing.getItem().getId(),
                itemResponse,
                listing.getTitle(),
                listing.getListingType(),
                regionCodes,
                listing.getDeliveryType(),
                listing.isActive(),
                listing.getDescription(),
                listing.getCreatedAt(),
                listing.getUpdatedAt()
        );
    }
}