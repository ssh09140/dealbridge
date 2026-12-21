package com.teamProject.dealBridge.listing.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

public record ListingCreateRequest(

        @NotBlank(message = "품목명을 입력해주세요.")
        @Size(max = 200, message = "품목명은 200자 이하여야 합니다.")
        String title,

        @NotNull(message = "표준 품목을 선택해주세요.")
        @Positive(message = "올바른 표준 품목을 선택해주세요.")
        Long itemId,

        @NotBlank(message = "거래 유형을 선택해주세요.")
        @Pattern(
                regexp = "SUPPLY|DEMAND",
                message = "올바른 거래 유형을 선택해주세요."
        )
        String listingType,

        @NotEmpty(message = "거래 가능 지역을 선택해주세요.")
        List<@NotBlank String> regionCodes,

        @Pattern(
                regexp = "REGULAR|ONCE|BOTH",
                message = "올바른 납품 방식을 선택해주세요."
        )
        String deliveryType,

        @NotNull(message = "공개 여부를 설정해주세요.")
        Boolean active,

        @Size(max = 2000, message = "품목 설명은 2000자 이하여야 합니다.")
        String description

) {
}