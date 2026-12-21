
package com.teamProject.dealBridge.catalog.controller;

import com.teamProject.dealBridge.catalog.dto.CategoryResponse;
import com.teamProject.dealBridge.catalog.dto.ItemResponse;
import com.teamProject.dealBridge.catalog.dto.RegionResponse;
import com.teamProject.dealBridge.catalog.service.CategoryService;
import com.teamProject.dealBridge.catalog.service.ItemService;
import com.teamProject.dealBridge.catalog.service.RegionService;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@RestController
@RequestMapping("/api")
public class CatalogController {

    private final CategoryService categoryService;
    private final ItemService itemService;
    private final RegionService regionService;

    // 추가: 세션에 저장할 표준 품목 ID 목록의 이름
    private static final String CREATED_ITEM_IDS = "createdItemIds";

    public CatalogController(
            CategoryService categoryService,
            ItemService itemService,
            RegionService regionService
    ) {
        this.categoryService = categoryService;
        this.itemService = itemService;
        this.regionService = regionService;
    }

    // 산업 카테고리 조회
    @GetMapping("/categories")
    public List<CategoryResponse> getCategories() {
        return categoryService.getCategories();
    }

    // 표준 품목 조회
    @GetMapping("/items")
    public List<ItemResponse> getItems(
            @RequestParam(required = false) Long categoryId
    ) {
        return itemService.getItems(categoryId);
    }

    // 수정: 사용자 표준 품목 직접 등록
    @PostMapping("/items")
    @ResponseStatus(HttpStatus.CREATED)
    public ItemResponse createItem(
            @RequestBody ItemCreateRequest request,
            HttpSession session
    ) {
        ItemResponse createdItem = itemService.createItem(
                request.categoryId(),
                request.name()
        );

        // 현재 세션에서 등록한 품목 ID 저장
        getCreatedItemIds(session).add(createdItem.id());

        return createdItem;
    }

    // 추가: 표준 품목 수정
    @PutMapping("/items/{id}")
    public ItemResponse updateItem(
            @PathVariable Long id,
            @RequestBody ItemUpdateRequest request,
            HttpSession session
    ) {
        // 현재 세션에서 등록한 품목인지 확인
        validateItemOwner(id, session);

        return itemService.updateItem(
                id,
                request.name()
        );
    }

    // 추가: 표준 품목 삭제
    @DeleteMapping("/items/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteItem(
            @PathVariable Long id,
            HttpSession session
    ) {
        // 현재 세션에서 등록한 품목인지 확인
        validateItemOwner(id, session);

        itemService.deleteItem(id);

        // 삭제한 품목 ID를 세션에서도 제거
        getCreatedItemIds(session).remove(id);
    }

    // 지역 조회
    @GetMapping("/regions")
    public List<RegionResponse> getRegions() {
        return regionService.getRegions();
    }

    // 추가: 현재 세션에서 등록한 품목 ID 목록 조회
    @SuppressWarnings("unchecked")
    private Set<Long> getCreatedItemIds(HttpSession session) {

        synchronized (session) {

            Set<Long> itemIds =
                    (Set<Long>) session.getAttribute(CREATED_ITEM_IDS);

            if (itemIds == null) {
                itemIds = ConcurrentHashMap.newKeySet();

                session.setAttribute(
                        CREATED_ITEM_IDS,
                        itemIds
                );
            }

            return itemIds;
        }
    }

    // 추가: 현재 세션에서 등록한 품목인지 검증
    private void validateItemOwner(
            Long itemId,
            HttpSession session
    ) {
        if (!getCreatedItemIds(session).contains(itemId)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "직접 등록한 품목만 수정하거나 삭제할 수 있습니다."
            );
        }
    }

    // 품목 등록 요청 데이터
    public record ItemCreateRequest(
            Long categoryId,
            String name
    ) {
    }

    // 추가: 품목 수정 요청 데이터
    public record ItemUpdateRequest(
            String name
    ) {
    }
}

