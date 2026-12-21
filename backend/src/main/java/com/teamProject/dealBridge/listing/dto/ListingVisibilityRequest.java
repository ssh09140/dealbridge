package com.teamProject.dealBridge.listing.dto;

import jakarta.validation.constraints.NotNull;

public record ListingVisibilityRequest(

        @NotNull(message = "공개 여부를 설정해주세요.")
        Boolean active

) {
}
