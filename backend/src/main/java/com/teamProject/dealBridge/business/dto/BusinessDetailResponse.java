package com.teamProject.dealBridge.business.dto;

import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.listing.dto.ListingResponse;
import java.util.List;

/** 공개 업체 상세와 실제 공개 상태인 등록 물품 목록. */
public record BusinessDetailResponse(
        Long id,
        String name,
        String industry,
        String city,
        String description,
        List<ListingResponse> listings
) {
    public static BusinessDetailResponse from(
            Business business,
            List<ListingResponse> listings
    ) {
        return new BusinessDetailResponse(
                business.getId(),
                business.getName(),
                business.getIndustry(),
                business.getRegion().getName(),
                business.getDescription(),
                listings
        );
    }
}
