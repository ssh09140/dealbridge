package com.teamProject.dealBridge.business.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** 담당 C | 업체 평가 댓글 등록 요청 DTO */
public record ReviewCommentCreateRequest(

        @NotBlank(message = "댓글 내용을 입력해주세요.")
        @Size(max = 500, message = "댓글은 최대 500자입니다.")
        String content

) {
}