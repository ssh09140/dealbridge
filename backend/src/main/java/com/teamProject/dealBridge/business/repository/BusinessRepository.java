package com.teamProject.dealBridge.business.repository;

import com.teamProject.dealBridge.business.entity.Business;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public interface BusinessRepository extends JpaRepository<Business, Long> {
    // TODO(B): add methods only when business rules are implemented.


    // 회원 ID로 업체 찾기 없으면 optional.isEmpty() 리턴
    Optional<Business> findByUserId(Long userId);

    // 입력받은 사업자번호 존재 유무 확인 (중복 등록 방지)
    boolean existsBusinessByBusinessNumber(String businessNumber);

    // 사용자 존재 유무 확인 (1:1 관계 유지)
    boolean existsByUserId(Long userId);

    Page<Business> findByIdIn(List<Long> businessIds, Pageable pageable);

    // 업체 ID로 업체와 지역 정보를 함께 조회
    @EntityGraph(attributePaths = {"region"})
    Optional<Business> findWithRegionById(Long id);

    // 업체 등록한 시간 최신순으로 4개 조회하기, 등록 시간이 같다면 Id 순으로 조회
    @EntityGraph(attributePaths = {"region"})
    List<Business> findTop4ByOrderByCreatedAtDescIdDesc();
}
