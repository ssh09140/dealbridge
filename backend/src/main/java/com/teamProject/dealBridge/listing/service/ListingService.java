package com.teamProject.dealBridge.listing.service;

import com.teamProject.dealBridge.auth.entity.User;
import com.teamProject.dealBridge.auth.repository.UserRepository;
import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.repository.BusinessRepository;
import com.teamProject.dealBridge.catalog.entity.Item;
import com.teamProject.dealBridge.catalog.entity.Region;
import com.teamProject.dealBridge.catalog.repository.ItemRepository;
import com.teamProject.dealBridge.catalog.repository.RegionRepository;
import com.teamProject.dealBridge.listing.dto.ListingCreateRequest;
import com.teamProject.dealBridge.listing.dto.ListingUpdateRequest;
import com.teamProject.dealBridge.listing.dto.ListingVisibilityRequest;
import com.teamProject.dealBridge.listing.dto.ListingResponse;
import com.teamProject.dealBridge.listing.entity.Listing;
import com.teamProject.dealBridge.listing.entity.ListingRegion;
import com.teamProject.dealBridge.listing.repository.ListingRepository;
import com.teamProject.dealBridge.listing.repository.ListingRegionRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

/** 담당 C | 거래 품목 서비스 */
@Service
public class ListingService {

    private final ListingRepository listingRepository;
    private final ListingRegionRepository listingRegionRepository;
    private final ItemRepository itemRepository;
    private final RegionRepository regionRepository;
    private final BusinessRepository businessRepository;
    private final UserRepository userRepository;

    // 생성자 주입
    public ListingService(
            ListingRepository listingRepository,
            ListingRegionRepository listingRegionRepository,
            ItemRepository itemRepository,
            RegionRepository regionRepository,
            BusinessRepository businessRepository,
            UserRepository userRepository
    ) {
        this.listingRepository = listingRepository;
        this.listingRegionRepository = listingRegionRepository;
        this.itemRepository = itemRepository;
        this.regionRepository = regionRepository;
        this.businessRepository = businessRepository;
        this.userRepository = userRepository;
    }

    // 1. 내 거래 품목 전체 조회
    @Transactional(readOnly = true)
    public List<ListingResponse> getMyListings(
            Principal principal
    ) {
        Business business = findMyBusiness(principal);

        return listingRepository
                .findByBusiness_Id(business.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // 2. 거래 품목 등록
    @Transactional
    public ListingResponse createListing(
            Principal principal,
            ListingCreateRequest request
    ) {
        Business business = findMyBusiness(principal);

        Item item = findItem(request.itemId());

        List<Region> regions = findRegions(
                request.regionCodes()
        );

        Listing listing = new Listing(
                business,
                item,
                request.listingType(),
                request.title().trim(),
                request.description(),
                request.deliveryType(),
                request.active()
        );

        listingRepository.save(listing);

        saveListingRegions(listing, regions);

        return toResponse(listing);
    }

    // 3. 거래 품목 수정
    @Transactional
    public ListingResponse updateListing(
            Principal principal,
            Long listingId,
            ListingUpdateRequest request
    ) {
        Business business = findMyBusiness(principal);

        Listing listing = findMyListing(
                listingId,
                business.getId()
        );

        Item item = findItem(request.itemId());

        List<Region> regions = findRegions(
                request.regionCodes()
        );

        listing.update(
                item,
                request.listingType(),
                request.title().trim(),
                request.description(),
                request.deliveryType(),
                request.active()
        );

        // 기존 거래 가능 지역 삭제
        listingRegionRepository.deleteByListing_Id(
                listingId
        );

        // 기존 지역 삭제를 DB에 먼저 반영
        listingRegionRepository.flush();

        // 변경된 거래 가능 지역 저장
        saveListingRegions(listing, regions);

        listingRepository.flush();

        return toResponse(listing);
    }

    // 4. 거래 품목 삭제
    @Transactional
    public void deleteListing(
            Principal principal,
            Long listingId
    ) {
        Business business = findMyBusiness(principal);

        Listing listing = findMyListing(
                listingId,
                business.getId()
        );

        // FK 제약조건 때문에 지역 정보를 먼저 삭제
        listingRegionRepository.deleteByListing_Id(
                listingId
        );

        listingRegionRepository.flush();

        listingRepository.delete(listing);
    }

    // 5. 거래 품목 공개 여부 변경
    @Transactional
    public ListingResponse updateVisibility(
            Principal principal,
            Long listingId,
            ListingVisibilityRequest request
    ) {
        Business business = findMyBusiness(principal);

        Listing listing = findMyListing(
                listingId,
                business.getId()
        );

        listing.updateVisibility(request.active());

        listingRepository.flush();

        return toResponse(listing);
    }

    // 6. 특정 업체의 공개 거래 품목 조회
    // B 담당 업체 상세 조회에서 사용
    @Transactional(readOnly = true)
    public List<ListingResponse> getActiveListingsByBusiness(
            Long businessId
    ) {
        return listingRepository
                .findByBusiness_IdAndActiveTrue(businessId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // 로그인한 사용자의 업체 조회
    private Business findMyBusiness(Principal principal) {

        if (principal == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED,
                    "로그인이 필요합니다."
            );
        }

        User user = userRepository
                .findByEmail(principal.getName())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "로그인이 필요합니다."
                        )
                );

        return businessRepository
                .findByUserId(user.getId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "등록된 업체 정보가 없습니다."
                        )
                );
    }

    // 본인 업체의 거래 품목 조회
    private Listing findMyListing(
            Long listingId,
            Long businessId
    ) {
        return listingRepository
                .findByIdAndBusiness_Id(
                        listingId,
                        businessId
                )
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "거래 품목을 찾을 수 없습니다."
                        )
                );
    }

    // 표준 품목 조회
    private Item findItem(Long itemId) {

        return itemRepository
                .findById(itemId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "등록되지 않은 표준 품목입니다."
                        )
                );
    }

    // 거래 가능 지역 검증 및 조회
    private List<Region> findRegions(
            List<String> regionCodes
    ) {

        if (regionCodes == null || regionCodes.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "거래 가능 지역을 선택해주세요."
            );
        }

        // 전국과 다른 지역을 동시에 선택할 수 없음
        if (regionCodes.contains("ALL")
                && regionCodes.size() > 1) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "전국과 다른 지역을 동시에 선택할 수 없습니다."
            );
        }

        // 중복 지역 검사
        if (new HashSet<>(regionCodes).size()
                != regionCodes.size()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "중복된 지역이 존재합니다."
            );
        }

        List<Region> regions = new ArrayList<>();

        for (String regionCode : regionCodes) {

            Region region = regionRepository
                    .findById(regionCode)
                    .orElseThrow(() ->
                            new ResponseStatusException(
                                    HttpStatus.BAD_REQUEST,
                                    "등록되지 않은 지역 코드입니다."
                            )
                    );

            regions.add(region);
        }

        return regions;
    }

    // 거래 품목별 지역 정보 저장
    private void saveListingRegions(
            Listing listing,
            List<Region> regions
    ) {
        List<ListingRegion> listingRegions =
                new ArrayList<>();

        for (Region region : regions) {

            ListingRegion listingRegion =
                    new ListingRegion(listing, region);

            listingRegions.add(listingRegion);
        }

        listingRegionRepository.saveAll(listingRegions);
    }

    // Entity를 Response DTO로 변환
    private ListingResponse toResponse(Listing listing) {

        List<String> regionCodes =
                listingRegionRepository
                        .findByListing_Id(listing.getId())
                        .stream()
                        .map(listingRegion ->
                                listingRegion
                                        .getRegion()
                                        .getCode()
                        )
                        .toList();

        return ListingResponse.from(
                listing,
                regionCodes
        );
    }
}