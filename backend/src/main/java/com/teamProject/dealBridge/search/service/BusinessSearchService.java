package com.teamProject.dealBridge.search.service;

import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.repository.BusinessRepository;
import com.teamProject.dealBridge.listing.entity.Listing;
import com.teamProject.dealBridge.listing.entity.ListingRegion;
import com.teamProject.dealBridge.listing.repository.ListingRepository;
import com.teamProject.dealBridge.listing.repository.ListingRegionRepository;
import com.teamProject.dealBridge.search.dto.BusinessSearchRequest;
import com.teamProject.dealBridge.search.dto.BusinessSearchResponse;
import com.teamProject.dealBridge.search.dto.PostPageResponse;

import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BusinessSearchService {
    private final ListingRegionRepository listingRegionRepository;
    private final ListingRepository listingRepository;
    private final BusinessRepository businessRepository;

    // 검색 조건에 맞는 업체 목록 조회
    public PostPageResponse searchBusinesses(
            BusinessSearchRequest request,
            int page,
            int size
    ) {

        // 1. 페이지네이션
        if (page < 0 || size < 1 || size > 50) {
            throw new IllegalArgumentException(
                    "page는 0 이상, size는 1~50이어야 합니다."
            );
        }

        PageRequest pageable = PageRequest.of(
                page,
                size,
                Sort.by("id").descending()
        );

        // 2. 검색 조건 정리
        String keyword = normalize(request.keyword());
        String category = request.category();
        Long itemId = request.itemId();
        String region = request.region();
        String deliveryType = request.deliveryType();
        String listingType = request.listingType();

        // 3. 지역에 해당하는 활성 Listing 조회
        List<Listing> listings;

        if (region == null) {
            listings = listingRepository.findByActiveTrue();
        }
        else {
            //전지역과 필터지역으로 설정된 리스트뽑기
            List<ListingRegion> listingRegions =
                    listingRegionRepository.findByRegion_CodeIn(
                            List.of(region, "ALL")
                    );

            List<Long> listingIds = listingRegions.stream()
                    .map(lr -> lr.getListing().getId())
                    .distinct()
                    .toList();

            if (listingIds.isEmpty()) {
                return emptyResponse(page, size);
            }

            listings = listingRepository.findByIdInAndActiveTrue(
                    listingIds
            );
        }

        // 4. 나머지 조건 필터링
        List<Listing> filteredListings = listings.stream()

                // 품목명 검색
                .filter(l ->
                        keyword == null ||
                        containsIgnoreCase( l.getTitle(), keyword)||
                        containsIgnoreCase(l.getItem().getName(), keyword)
                )

                // 산업 카테고리
                .filter(l ->
                        category == null ||
                        l.getItem().getCategory().getName().equalsIgnoreCase(category)
                )

                // 표준 품목군 필터
                .filter(l ->
                        itemId == null || l.getItem().getId().equals(itemId)
                )

                // 거래 유형
                .filter(l ->
                        listingType == null||
                        (l.getListingType() != null && l.getListingType().equalsIgnoreCase(listingType)
                    )
                )

                // 납품 방식
                .filter(l ->
                    matchesDeliveryType(l.getDeliveryType(),deliveryType)
                )
                .toList();

        if (filteredListings.isEmpty()) {
            return emptyResponse(page, size);
        }

        // 5. 검색 조건에 일치한 업체 ID 추출
        List<Long> businessIds = filteredListings.stream()
                .map(l -> l.getBusiness().getId())
                .distinct()
                .toList();

        // 6. 업체 조회 및 페이지네이션
        Page<Business> businesses =
                businessRepository.findByIdIn(
                        businessIds,
                        pageable
                );

        // 7. 현재 페이지에 속한 업체의 검색 일치 품목은 기존대로 보존한다.
        Set<Long> pageBusinessIds = new HashSet<>();
        for (Business business : businesses.getContent()) {
            pageBusinessIds.add(business.getId());
        }

        Map<Long, List<BusinessSearchResponse.MatchedItem>> matchedItemMap = new HashMap<>();
        for (Listing listing : filteredListings) {
            Long businessId = listing.getBusiness().getId();
            if (!pageBusinessIds.contains(businessId)) {
                continue;
            }
            matchedItemMap.computeIfAbsent(businessId, id -> new ArrayList<>())
                    .add(toMatchedItem(listing));
        }

        // 8. 검색된 업체들의 '전체 활성 품목'을 가져온다.
        // 검색어·품목명·SUPPLY/DEMAND는 업체 선정에 사용하고,
        // 카드 표시에는 별개로 지역 또는 전국(ALL) 거래가 가능한 품목을 사용한다.
        List<Listing> activePageListings = pageBusinessIds.isEmpty()
                ? List.of()
                : listingRepository.findByBusiness_IdInAndActiveTrue(pageBusinessIds);

        List<Long> activeListingIds = activePageListings.stream()
                .map(Listing::getId)
                .toList();

        Map<Long, List<ListingRegion>> regionsByListingId = new HashMap<>();
        if (!activeListingIds.isEmpty()) {
            for (ListingRegion relation : listingRegionRepository.findByListing_IdIn(activeListingIds)) {
                regionsByListingId.computeIfAbsent(
                        relation.getListing().getId(), id -> new ArrayList<>()
                ).add(relation);
            }
        }

        Map<Long, List<BusinessSearchResponse.MatchedItem>> visibleItemMap = new HashMap<>();
        Map<Long, LinkedHashSet<String>> tradingRegions = new HashMap<>();

        for (Listing listing : activePageListings) {
            List<ListingRegion> relations = regionsByListingId.getOrDefault(listing.getId(), List.of());

            // 지역 필터가 있는 경우 해당 지역 또는 전국에서 거래 가능한 품목만 보여준다.
            if (region != null && relations.stream().noneMatch(relation ->
                    region.equals(relation.getRegion().getCode())
                            || "ALL".equals(relation.getRegion().getCode()))) {
                continue;
            }

            Long businessId = listing.getBusiness().getId();
            visibleItemMap.computeIfAbsent(businessId, id -> new ArrayList<>())
                    .add(toMatchedItem(listing));

            // 카드에 보이는 품목들의 거래 가능 지역만 집계한다.
            for (ListingRegion relation : relations) {
                String regionName = "ALL".equals(relation.getRegion().getCode())
                        ? "전국"
                        : relation.getRegion().getName();
                tradingRegions.computeIfAbsent(businessId, id -> new LinkedHashSet<>())
                        .add(regionName);
            }
        }

        List<BusinessSearchResponse> content = new ArrayList<>();
        for (Business business : businesses.getContent()) {
            Long id = business.getId();
            LinkedHashSet<String> regions = tradingRegions.getOrDefault(id, new LinkedHashSet<>());
            List<String> regionNames = regions.contains("전국")
                    ? List.of("전국")
                    : new ArrayList<>(regions);
            content.add(BusinessSearchResponse.from(
                    business,
                    matchedItemMap.getOrDefault(id, List.of()),
                    regionNames,
                    visibleItemMap.getOrDefault(id, List.of())
            ));
        }

        // 9. 페이지 응답 반환
        return new PostPageResponse(
                content,
                page,
                size,
                businesses.getTotalElements(),
                businesses.getTotalPages(),
                businesses.isFirst(),
                businesses.isLast()
        );
    }

    private BusinessSearchResponse.MatchedItem toMatchedItem(Listing listing) {
        return new BusinessSearchResponse.MatchedItem(
                listing.getId(),
                listing.getItem().getName(),
                listing.getTitle(),
                listing.getListingType()
        );
    }

    // 공백 정리
    private String normalize(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }

        return value.trim();
    }

    // 대소문자 구분 없는 문자열 포함 검색
    private boolean containsIgnoreCase(String value,String keyword) {

        return value != null &&
                value.toLowerCase(Locale.ROOT).contains(keyword.toLowerCase(Locale.ROOT));
    }

    // 납품 방식 비교
    private boolean matchesDeliveryType(String actual,String requested) {
        if (requested == null) {
            return true;
        }

        if (actual == null) {
            return false;
        }

        if (requested.equalsIgnoreCase("BOTH")) {
            return actual.equalsIgnoreCase("BOTH");
        }

        return actual.equalsIgnoreCase(requested)
                || actual.equalsIgnoreCase("BOTH");
    }

    // 검색 결과 없음
    private PostPageResponse emptyResponse(int page,int size) {
        return new PostPageResponse(
                List.of(),
                page,
                size,
                0L,
                0,
                page == 0,
                true
        );
    }
}