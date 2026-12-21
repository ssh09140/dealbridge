package com.teamProject.dealBridge.catalog.repository;

import com.teamProject.dealBridge.catalog.entity.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ItemRepository extends JpaRepository<Item, Long> {

    // 카테고리별 품목 조회
    List<Item> findByCategory_Id(Long categoryId);

    // 동일 카테고리 내 품목 중복 확인
    boolean existsByCategory_IdAndName(Long categoryId, String name);

    // 추가: 수정할 품목 자신을 제외한 중복 확인
    boolean existsByCategory_IdAndNameAndIdNot(
            Long categoryId,
            String name,
            Long id
    );

    // 추가: 거래 품목에서 사용 중인 표준 품목인지 확인
    @Query(
            value = "SELECT COUNT(*) FROM listings WHERE item_id = :itemId",
            nativeQuery = true
    )
    long countListingsByItemId(@Param("itemId") Long itemId);
}
