package com.teamProject.dealBridge.business.dto;

/** 담당 C | 업체 평균 별점 및 평가 개수 응답 DTO */
public record ReviewSummaryResponse(

        Long businessId,
        Double averageRating,
        long reviewCount

) {
}