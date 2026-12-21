
package com.teamProject.dealBridge.catalog.service;

import com.teamProject.dealBridge.catalog.dto.ItemResponse;
import com.teamProject.dealBridge.catalog.entity.Category;
import com.teamProject.dealBridge.catalog.entity.Item;
import com.teamProject.dealBridge.catalog.repository.CategoryRepository;
import com.teamProject.dealBridge.catalog.repository.ItemRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class ItemService {

    private final ItemRepository itemRepository;
    private final CategoryRepository categoryRepository;

    public ItemService(
            ItemRepository itemRepository,
            CategoryRepository categoryRepository
    ) {
        this.itemRepository = itemRepository;
        this.categoryRepository = categoryRepository;
    }

    // 기존 표준 품목 조회
    public List<ItemResponse> getItems(Long categoryId) {

        if (categoryId == null) {
            return itemRepository.findAll()
                    .stream()
                    .map(item -> new ItemResponse(
                            item.getId(),
                            item.getCategory().getId(),
                            item.getName()
                    ))
                    .toList();
        }

        return itemRepository.findByCategory_Id(categoryId)
                .stream()
                .map(item -> new ItemResponse(
                        item.getId(),
                        item.getCategory().getId(),
                        item.getName()
                ))
                .toList();
    }

    // 사용자 표준 품목 직접 등록
    @Transactional
    public ItemResponse createItem(Long categoryId, String name) {

        if (categoryId == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "카테고리를 선택해주세요."
            );
        }

        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "품목명을 입력해주세요."
            );
        }

        name = name.trim();

        if (name.length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "품목명은 100자 이하여야 합니다."
            );
        }

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "존재하지 않는 카테고리입니다."
                ));

        if (itemRepository.existsByCategory_IdAndName(categoryId, name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 등록된 품목입니다."
            );
        }

        Item item = new Item(category, name);
        Item savedItem = itemRepository.save(item);

        return new ItemResponse(
                savedItem.getId(),
                savedItem.getCategory().getId(),
                savedItem.getName()
        );
    }

    // 추가: 표준 품목 수정
    @Transactional
    public ItemResponse updateItem(Long itemId, String name) {

        if (name == null || name.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "품목명을 입력해주세요."
            );
        }

        name = name.trim();

        if (name.length() > 100) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "품목명은 100자 이하여야 합니다."
            );
        }

        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "존재하지 않는 품목입니다."
                ));

        // 이미 거래 품목에서 사용 중이면 수정 제한
        if (itemRepository.countListingsByItemId(itemId) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "거래 품목에서 사용 중인 표준 품목은 수정할 수 없습니다."
            );
        }

        Long categoryId = item.getCategory().getId();

        // 자기 자신을 제외한 중복 품목 검사
        if (itemRepository.existsByCategory_IdAndNameAndIdNot(
                categoryId,
                name,
                itemId
        )) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "이미 등록된 품목입니다."
            );
        }

        item.updateName(name);

        try {
            itemRepository.flush();
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "품목명을 수정할 수 없습니다."
            );
        }

        return new ItemResponse(
                item.getId(),
                item.getCategory().getId(),
                item.getName()
        );
    }

    // 추가: 표준 품목 삭제
    @Transactional
    public void deleteItem(Long itemId) {

        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "존재하지 않는 품목입니다."
                ));

        // 이미 거래 품목에서 사용 중이면 삭제 제한
        if (itemRepository.countListingsByItemId(itemId) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "거래 품목에서 사용 중인 표준 품목은 삭제할 수 없습니다."
            );
        }

        try {
            itemRepository.delete(item);
            itemRepository.flush();
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "사용 중인 표준 품목은 삭제할 수 없습니다."
            );
        }
    }
}


