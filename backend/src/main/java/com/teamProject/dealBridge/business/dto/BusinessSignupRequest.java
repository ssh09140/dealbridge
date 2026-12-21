package com.teamProject.dealBridge.business.dto;

import jakarta.validation.constraints.*;

import java.time.LocalDate;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public record BusinessSignupRequest(
        @NotBlank(message = "빈칸 안됨")
        @Pattern(regexp = "[0-9]{10}", message = "사업자 번호는 숫자 10자리여야 합니다")
        String businessNumber,

        // 사업자등록증에 기재된 대표자명. 국세청 검증에만 사용한다.
        @NotBlank(message = "대표자명을 입력해주세요.")
        String representativeName,

        // 프론트에서 "2024-03-15"로 받아 국세청에 보낼 때 "20240315"로 변환한다.
        @NotNull(message = "개업일자를 입력해주세요.")
        LocalDate openingDate,

        @NotBlank(message = "빈칸 안됨")
        @Size(max = 20)
        String regionCode,

        @NotBlank(message = "빈칸 안됨")
        @Size(max = 150, message = "이름이 너무 깁니다.")
        String name,

        @NotBlank(message = "빈칸 안됨")
        @Size(max = 100)
        String industry,

        @NotBlank(message = "빈칸 안됨")
        String description,

        @NotBlank(message = "빈칸 안됨")
        @Size(max = 255)
        String address,

        @NotBlank(message = "빈칸 안됨")
        @Size(max = 30, message = "올바르지 않은 번호 형식입니다")
        String phone,

        @NotBlank(message = "빈칸 안됨")
        @Email
        @Size(max = 255, message = "올바르지 않은 이메일 형식 입니다.")
        String contactEmail
) {
}
