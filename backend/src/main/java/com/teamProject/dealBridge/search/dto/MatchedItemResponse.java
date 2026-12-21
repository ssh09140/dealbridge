package com.teamProject.dealBridge.search.dto;

public record MatchedItemResponse(
        Long id,
        String itemName,
        String title,
        String listingType
) {
}

