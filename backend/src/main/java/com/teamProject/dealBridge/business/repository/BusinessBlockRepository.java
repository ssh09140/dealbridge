package com.teamProject.dealBridge.business.repository;

import com.teamProject.dealBridge.business.entity.BusinessBlock;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessBlockRepository extends JpaRepository<BusinessBlock, Long> {
    // blocker.id와 blocked.id가 모두 일치하는 차단 기록이 있는지 확인해요.
    boolean existsByBlocker_IdAndBlocked_Id(Long blockerId, Long blockedId);
    // A가 B에게 건 차단만 삭제해요. B가 A에게 건 차단은 유지돼요.
    long deleteByBlocker_IdAndBlocked_Id(Long blockerId, Long blockedId);
}
