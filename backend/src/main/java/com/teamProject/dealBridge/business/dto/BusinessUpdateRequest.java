package com.teamProject.dealBridge.business.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** 담당 B | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public record BusinessUpdateRequest(
        @NotBlank(message = "공백 불가")
        @Size(max = 20)
        String regionCode,

        @NotBlank(message = "공백 불가")
        @Size(max = 150, message = "형식이 맞지 않습니다")
        String name,

        @NotBlank(message = "공백 불가")
        @Size(max = 100, message = "형식이 맞지 않습니다")
        String industry,

        @NotBlank(message = "공백불가")
        String description,

        @NotBlank(message = "공백 불가")
        @Size(max = 255, message = "형식이 맞지 않습니다")
        String address,

        @NotBlank(message = "공백 불가")
        @Size(max = 30, message = "형식이 맞지 않습니다")
        String phone,

        @NotBlank(message = "공백 불가")
        @Email
        @Size(max = 255, message = "형식이 맞지 않습니다")
        String contactEmail
) {
}
