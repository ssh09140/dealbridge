package com.teamProject.dealBridge.business.service;

import com.teamProject.dealBridge.auth.entity.User;
import com.teamProject.dealBridge.business.dto.*;
import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.repository.BusinessRepository;
import com.teamProject.dealBridge.catalog.entity.Region;
import com.teamProject.dealBridge.catalog.repository.RegionRepository;
import com.teamProject.dealBridge.listing.entity.Listing;
import com.teamProject.dealBridge.listing.entity.ListingRegion;
import com.teamProject.dealBridge.listing.dto.ListingResponse;
import com.teamProject.dealBridge.listing.repository.ListingRepository;
import com.teamProject.dealBridge.listing.repository.ListingRegionRepository;
import java.util.Map;
import java.util.HashMap;

import org.springframework.http.HttpStatus;
import org.springframework.messaging.handler.annotation.support.MethodArgumentNotValidException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */

@Service
public class BusinessService {

    // 생성자 주입
    private final BusinessRepository businessRepository;
    private final RegionRepository regionRepository;
    private final ListingRepository listingRepository;
    private final ListingRegionRepository listingRegionRepository;

    public BusinessService(
            BusinessRepository businessRepository,
            RegionRepository regionRepository,
            ListingRepository listingRepository,
            ListingRegionRepository listingRegionRepository
    ) {
        this.businessRepository = businessRepository;
        this.regionRepository = regionRepository;
        this.listingRepository = listingRepository;
        this.listingRegionRepository = listingRegionRepository;
    }

    // 회원가입 시 업체 정보 생성
    @Transactional
    public Business createBusiness(User user, BusinessSignupRequest request) {
        if (businessRepository.existsByUserId(user.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 업체를 등록한 회원입니다"
            );
        }

        if (businessRepository.existsBusinessByBusinessNumber(request.businessNumber())) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 등록된 사업자 번호 입니다."
            );
        }

        Region region = findBusinessRegion(request.regionCode());

        return businessRepository.save(new Business(
                user,
                request.businessNumber(),
                region,
                request.name(),
                request.industry(),
                request.description(),
                request.address(),
                request.phone(),
                request.contactEmail()
        ));
    }

    // 업체 소재지로 사용할 수 있는 지역인지 확인하고 조회
    private Region findBusinessRegion(String regionCode) {
        if ("ALL".equals(regionCode)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "업체 소재지는 전국(ALL)으로 지정할 수 없습니다."
            );
        }

        return regionRepository.findById(regionCode)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "등록되지 않은 지역 코드입니다."
                ));
    }


    // 내 업체 정보 조회
    @Transactional(readOnly = true)
    public BusinessResponse getMyBusiness(Long userId) {
        // TODO: userId 없으면 Exception
      Business business = businessRepository.findByUserId(userId).orElseThrow(
              () -> new ResponseStatusException(
                      HttpStatus.NOT_FOUND,
                      "조회 실패"
              )
      ); // TODO: exception 연결
        return BusinessResponse.from(business);
    }


    // 업체 업데이트
    @Transactional
    public BusinessResponse updateBusiness(Long userId, BusinessUpdateRequest request) {
        Business business = businessRepository.findByUserId(userId).orElseThrow(
                () -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "업데이트 실패"
                )
        );

        business.update(
                findBusinessRegion(request.regionCode()),
                request.name(),
                request.industry(),
                request.description(),
                request.address(),
                request.phone(),
                request.contactEmail());
        return BusinessResponse.from(business);
    }

    // 연락처 조회
    @Transactional(readOnly = true)
    public BusinessContactResponse getBusinessContact(Long businessId) {
        Business business = businessRepository.findById(businessId).orElseThrow(
                () -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "연락처 조회 실패"
                )
        );
        return BusinessContactResponse.from(business);
    }

    // 상세보기
    @Transactional(readOnly = true)
    public BusinessDetailResponse getBusinessDetail(Long businessId) {
        Business business = businessRepository.findById(businessId).orElseThrow(
                () -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "상세보기 실패"
                )
        );
        // 상세에서는 실제로 활성화된 등록 물품만 노출한다.
        List<Listing> listings = listingRepository.findByBusiness_IdAndActiveTrue(businessId);
        List<Long> listingIds = new ArrayList<>();
        for (Listing listing : listings) {
            listingIds.add(listing.getId());
        }

        Map<Long, List<String>> regionCodes = new HashMap<>();
        if (!listingIds.isEmpty()) {
            for (ListingRegion relation : listingRegionRepository.findByListing_IdIn(listingIds)) {
                Long listingId = relation.getListing().getId();
                regionCodes.computeIfAbsent(listingId, key -> new ArrayList<>())
                        .add(relation.getRegion().getCode());
            }
        }

        List<ListingResponse> responses = new ArrayList<>();
        for (Listing listing : listings) {
            responses.add(ListingResponse.from(
                    listing,
                    regionCodes.getOrDefault(listing.getId(), List.of())
            ));
        }

        return BusinessDetailResponse.from(business, responses);
    }

    // 신규업체 4개 조회
    @Transactional(readOnly = true)
    public List<RecentBusinessResponse> getRecentBusinesses() {
        List<Business> businesses = businessRepository.findTop4ByOrderByCreatedAtDescIdDesc();
        List<RecentBusinessResponse> responses = new ArrayList<>();
        for (Business business:businesses) {
            responses.add(RecentBusinessResponse.from(business));
        }
        return responses;
    }
}
