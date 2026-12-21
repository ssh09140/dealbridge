package com.teamProject.dealBridge.business.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/** 담당 C | 업체 평가 수정 요청 DTO */
public record ReviewUpdateRequest(

        @NotNull(message = "별점을 입력해주세요.")
        @Min(value = 1, message = "별점은 최소 1점입니다.")
        @Max(value = 5, message = "별점은 최대 5점입니다.")
        Integer rating,

        @NotBlank(message = "평가 내용을 입력해주세요.")
        @Size(max = 500, message = "평가 내용은 최대 500자입니다.")
        String content

) {
}