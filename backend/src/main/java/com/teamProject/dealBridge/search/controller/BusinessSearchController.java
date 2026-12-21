package com.teamProject.dealBridge.search.controller;

import com.teamProject.dealBridge.search.dto.BusinessSearchRequest;
import com.teamProject.dealBridge.search.dto.BusinessSearchResponse;
import com.teamProject.dealBridge.search.dto.PostPageResponse;
import com.teamProject.dealBridge.search.service.BusinessSearchService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/** 담당 D | 초기 파일 뼈대. 기능 로직과 DTO 필드는 미구현입니다. */
@RestController
@RequiredArgsConstructor
public class BusinessSearchController {
    private final BusinessSearchService businessSearchService;

    @GetMapping("/api/businesses")
    public ResponseEntity<PostPageResponse> searchBusinesses(
            @ModelAttribute @Valid BusinessSearchRequest request,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ){
        return ResponseEntity.ok(businessSearchService.searchBusinesses(request,page,size));
    }
}
