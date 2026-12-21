package com.teamProject.dealBridge.auth.dto;

import com.teamProject.dealBridge.business.dto.BusinessSignupRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

/** 담당 A | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
public record SignupRequest(
        @NotBlank(message = "이메일을 입력해주세요.")
        @Email(message = "올바른 이메일 형식으로 입력해주세요.")
        @Size(max = 255, message = "이메일은 255자 이하로 입력해주세요.")
        String email,

        @NotBlank(message = "비밀번호를 입력해주세요.")
        @Size(min = 8, message = "비밀번호는 8자 이상으로 입력해주세요.")
        // 영문, 숫자, 영문·숫자 이외의 문자가 각각 하나 이상 있는지 검사한다.
        @Pattern(
                regexp = "^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).*$",
                message = "비밀번호에는 영문, 숫자, 특수문자가 각각 하나 이상 포함되어야 합니다."
        )
        String password,

        @NotNull(message = "업체 정보를 입력해주세요.")
        @Valid
        BusinessSignupRequest business
) {
    // TODO(A): define request/response fields before wiring endpoints.
}
