package com.teamProject.dealBridge.common.dto;

import java.util.Map;

/** 담당 A | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public record ErrorResponse(
        String code,
        String message,
        Map<String, String> fieldErrors
) {
    // TODO(A): define request/response fields before wiring endpoints.

    public ErrorResponse(String code, String message) {
        this(code, message, Map.of());
    }
}
