package com.teamProject.dealBridge.search.dto;

import com.teamProject.dealBridge.business.entity.Business;
import java.util.List;

/** 검색 결과에 표시할 업체와 검색에 일치한 활성 물품의 거래 정보를 제공한다. */
public record BusinessSearchResponse(
        Long businessId,
        String businessName,
        String regionName,
        String businessIndustry,
        String businessDescription,
        List<String> matchedItemNames,
        List<String> tradingRegionNames,
        List<String> matchedListingTitles,
        List<MatchedItem> matchedItems,
        // 검색어/품목 조건과 별도로, 선택 지역에서 실제 거래 가능한 활성 품목 목록
        List<MatchedItem> allItems
) {
    public record MatchedItem(
            Long id,
            String itemName,
            String title,
            String listingType
    ) {}

    public static BusinessSearchResponse from(
            Business business,
            List<MatchedItem> matchedItems,
            List<String> tradingRegionNames,
            List<MatchedItem> allItems
    ) {
        List<String> names = matchedItems.stream()
                .map(MatchedItem::itemName)
                .distinct()
                .toList();

        List<String> titles = matchedItems.stream()
                .map(MatchedItem::title)
                .filter(title -> title != null && !title.isBlank())
                .distinct()
                .toList();

        return new BusinessSearchResponse(
                business.getId(),
                business.getName(),
                business.getRegion().getName(),
                business.getIndustry(),
                business.getDescription(),
                names,
                tradingRegionNames,
                titles,
                matchedItems,
                allItems
        );
    }
}
