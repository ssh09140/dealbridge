package com.teamProject.dealBridge.business.dto;

import com.teamProject.dealBridge.business.entity.Business;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */

// 업체의 phone, email, address 를 넘기는 응답용 DTO
public record BusinessContactResponse(
    String phone,
    String contactEmail,
    String address
) {

    // Entity > DTO
    public static BusinessContactResponse from(Business business) {
        return new BusinessContactResponse(
                business.getPhone(),
                business.getContactEmail(),
                business.getAddress()
        );
    }
}
