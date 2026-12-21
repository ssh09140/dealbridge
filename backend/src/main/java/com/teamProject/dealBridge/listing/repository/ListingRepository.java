package com.teamProject.dealBridge.listing.repository;

import com.teamProject.dealBridge.listing.entity.Listing;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface ListingRepository extends JpaRepository<Listing, Long> {

    // 내 업체의 전체 거래 품목 조회
    List<Listing> findByBusiness_Id(Long businessId);

    // 검색 결과 페이지에 포함된 업체들의 전체 활성 품목을 일괄 조회한다.
    List<Listing> findByBusiness_IdInAndActiveTrue(Collection<Long> businessIds);

    // 특정 업체의 활성 거래 품목 조회
    List<Listing> findByBusiness_IdAndActiveTrue(Long businessId);

    // 거래 품목 조회 및 소유권 확인
    Optional<Listing> findByIdAndBusiness_Id(
            Long id,
            Long businessId
    );

    //해당 물품리스트가 액티브 상태인지 확인하고 가져오기
    List<Listing> findByIdInAndActiveTrue(Collection<Long> listingIds);

    //사용자가 전체지역 선택시에 사용
    List<Listing> findByActiveTrue();
}