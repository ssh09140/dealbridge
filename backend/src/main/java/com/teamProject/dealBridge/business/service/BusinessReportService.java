package com.teamProject.dealBridge.business.service;

import com.teamProject.dealBridge.business.dto.BusinessReportRequest;
import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.entity.BusinessReport;
import com.teamProject.dealBridge.business.repository.BusinessReportRepository;
import com.teamProject.dealBridge.business.repository.BusinessRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class BusinessReportService {
    private final BusinessReportRepository businessReportRepository;
    private final BusinessRepository businessRepository;

    public BusinessReportService(BusinessReportRepository businessReportRepository, BusinessRepository businessRepository) {
        this.businessReportRepository = businessReportRepository;
        this.businessRepository = businessRepository;
    }

    @Transactional
    public void report(Long myBusinessId, Long targetId, BusinessReportRequest request) {
        if(myBusinessId.equals(targetId)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "자신의 업체는 신고 불가."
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
                        "신고 대상을 찾을 수 없습니다."
                )
        );
        BusinessReport businessReport = new BusinessReport(myBusiness, target, request.reason(), request.detail());
        businessReportRepository.save(businessReport);
    }
}
