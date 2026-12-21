package com.teamProject.dealBridge.search.dto;

import jakarta.validation.constraints.NotNull;

/** 담당 D | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public record BusinessSearchRequest(
        String keyword,
        String category,
        Long itemId,
        String region,
        String deliveryType,
        String listingType
) {
}
