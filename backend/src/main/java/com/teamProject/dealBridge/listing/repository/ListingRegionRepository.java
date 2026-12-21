package com.teamProject.dealBridge.listing.repository;

import com.teamProject.dealBridge.listing.entity.ListingRegion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;

public interface ListingRegionRepository
        extends JpaRepository<ListingRegion, Long> {

    // 거래 품목별 거래 가능 지역 조회
    List<ListingRegion> findByListing_Id(Long listingId);

    // 거래 품목의 기존 거래 가능 지역 삭제
    void deleteByListing_Id(Long listingId);

    // 검색 결과/업체 상세 페이지에 필요한 거래 가능 지역을 일괄 조회
    List<ListingRegion> findByListing_IdIn(Collection<Long> listingIds);

    //해당 지역코드를 가지고 있는 리스트 추리기
    List<ListingRegion> findByRegion_CodeIn(Collection<String> regionCodes);
}
