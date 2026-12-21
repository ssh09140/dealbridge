package com.teamProject.dealBridge.favorite.dto;

import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.favorite.entity.Favorite;

import java.time.LocalDateTime;
import java.util.List;

public record FavoriteResponse(
        Long favoriteId,
        Long businessId,
        String businessName,
        String businessIndustry,
        String businessDescription
) {
    public FavoriteResponse(Long favoriteId, Long businessId, String businessName, String businessIndustry, String businessDescription) {
        this.favoriteId = favoriteId;
        this.businessId = businessId;
        this.businessName = businessName;
        this.businessIndustry = businessIndustry;
        this.businessDescription = businessDescription;
    }

    public static FavoriteResponse from(Favorite favorite, Business business){
        return new FavoriteResponse(
                favorite.getId(),
                business.getId(),
                business.getName(),
                business.getIndustry(),
                business.getDescription()
        );
    }
}
