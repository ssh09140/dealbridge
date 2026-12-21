package com.teamProject.dealBridge.business.dto;

import com.teamProject.dealBridge.business.entity.Business;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public record BusinessResponse(
        Long id,
        String businessNumber,
        String regionCode,
        String name,
        String industry,
        String description,
        String address,
        String phone,
        String contactEmail
) {






    // Entity > DTO
    public static BusinessResponse from(Business business) {
        return new BusinessResponse(
                business.getId(),
                business.getBusinessNumber(),
                business.getRegion().getCode(),
                business.getName(),
                business.getIndustry(),
                business.getDescription(),
                business.getAddress(),
                business.getPhone(),
                business.getContactEmail()
        );
    }
}
