package com.teamProject.dealBridge.business.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record BusinessReportRequest(
        @NotBlank
        @Size(max = 50)
        String reason,
        @Size(max = 1000)
        String detail
) {
}
