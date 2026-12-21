package com.teamProject.dealBridge.favorite.repository;

import com.teamProject.dealBridge.favorite.entity.Favorite;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FavoriteRepository extends JpaRepository<Favorite, Long> {

    //사용자 id로 즐겨찾기 목록 가져오기
    Page<Favorite> findByUser_Id(Long userId, Pageable pageable);

    //사용자id 와 업체id로 삭제하기
    void deleteByUser_IdAndBusiness_Id(Long user_id, Long business_id);

    //중복검사
    boolean existsByBusiness_IdAndUser_Id(Long businessId, Long userId);
}
