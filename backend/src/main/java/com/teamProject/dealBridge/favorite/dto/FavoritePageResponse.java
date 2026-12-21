package com.teamProject.dealBridge.favorite.dto;

import java.util.List;

public record FavoritePageResponse(
        List<FavoriteResponse> content, // 해당 페이지에 있는 즐겨찾기 업체 목록
        int page, // 0부터 시작하는 페이지 번호
        int size, // 한페이지당 몇개 글 보여줄지 결정
        long totalElements, // 전체 게시글 수
        int totalPages, // 전체 페이지 수
        boolean first, // 첫페이지 여부
        boolean last // 마지막 페이지 여부
) {
}
