package com.teamProject.dealBridge.business.dto;

import com.teamProject.dealBridge.business.entity.Business;

public record RecentBusinessResponse(
        Long id,
        String name,
        String industry,
        String regionName
) {
    public static RecentBusinessResponse from(Business business) {
        return new RecentBusinessResponse(business.getId(), business.getName(), business.getIndustry(), business.getRegion().getName());
    }
}
