package com.teamProject.dealBridge.business.service;

import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.entity.BusinessBlock;
import com.teamProject.dealBridge.business.repository.BusinessBlockRepository;
import com.teamProject.dealBridge.business.repository.BusinessRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BusinessBlockService {
    private final BusinessRepository businessRepository;
    private final BusinessBlockRepository businessBlockRepository;

    public BusinessBlockService(BusinessRepository businessRepository, BusinessBlockRepository businessBlockRepository) {
        this.businessRepository = businessRepository;
        this.businessBlockRepository = businessBlockRepository;
    }

    @Transactional
    public void block(Long myBusinessId, Long targetId) {
        if(myBusinessId.equals(targetId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "자신의 업체는 차단 불가"
            );
        }
        Business myBusiness = businessRepository.findById(myBusinessId).orElseThrow(
                () -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "내 업체 정보를 찾을 수 없습니다."
                )
        );
        Business target = businessRepository.findById(targetId).orElseThrow(
                () -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "차단 대상을 찾을 수 없습니다."
                )
        );
        if(businessBlockRepository.existsByBlocker_IdAndBlocked_Id(myBusinessId, targetId)) return;
        businessBlockRepository.save(new BusinessBlock(myBusiness, target));
    }

    @Transactional
    public void unblock(Long myBusinessId, Long targetId) {
        businessBlockRepository.deleteByBlocker_IdAndBlocked_Id(myBusinessId, targetId);
    }

    @Transactional(readOnly = true)
    public boolean isBlocked(Long myBusinessId, Long targetId) {
        return businessBlockRepository.existsByBlocker_IdAndBlocked_Id(myBusinessId, targetId);
    }

    @Transactional(readOnly = true)
    public void checkChatAllowed(Long firstBusinessId, Long secondBusinessId) {
        if(isBlocked(firstBusinessId, secondBusinessId) || isBlocked(secondBusinessId, firstBusinessId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "현재 이 업체와 채팅할 수 없습니다."
            );
        }
    }
}
