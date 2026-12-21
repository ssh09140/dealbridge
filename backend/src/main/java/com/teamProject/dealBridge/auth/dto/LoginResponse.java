package com.teamProject.dealBridge.auth.dto;

/** 담당 A | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public record LoginResponse(
        Long userId,
        String email,
        Long businessId
) {
    // TODO(A): define request/response fields before wiring endpoints.
}
