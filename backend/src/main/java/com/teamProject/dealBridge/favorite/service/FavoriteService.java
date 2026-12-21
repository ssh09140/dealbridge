package com.teamProject.dealBridge.favorite.service;

import com.teamProject.dealBridge.auth.entity.User;
import com.teamProject.dealBridge.auth.repository.UserRepository;
import com.teamProject.dealBridge.business.entity.Business;
import com.teamProject.dealBridge.business.repository.BusinessRepository;
import com.teamProject.dealBridge.favorite.dto.FavoritePageResponse;
import com.teamProject.dealBridge.favorite.dto.FavoriteResponse;
import com.teamProject.dealBridge.favorite.entity.Favorite;
import com.teamProject.dealBridge.favorite.repository.FavoriteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.security.Principal;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class FavoriteService {
    private final FavoriteRepository favoriteRepository;
    private final UserRepository userRepository;
    private final BusinessRepository businessRepository;

    //Get; 사용자의 즐겨찾기 리스트 불러오기
    @Transactional(readOnly = true)
    public FavoritePageResponse getFavorites(Principal principal, int page, int size, String sort){
        Long userId = toUserId(principal);

        if (page < 0 || size < 1 || size > 50 ||
            !Set.of("recent","name").contains(sort)
        ) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "페이지 조건 잘못됨"
            );
        }

        Sort sortOrder = sort.equals("recent") ?
                Sort.by("id").descending() //최신순
                :
                Sort.by("business.name").ascending().and(Sort.by("id").descending()); //이름순

        PageRequest pageable = PageRequest.of(
                page,
                size,
                sortOrder
        );

        Page<Favorite> favorites = favoriteRepository.findByUser_Id(userId, pageable);
        List<FavoriteResponse> responses = new ArrayList<>();
        for(Favorite favorite: favorites){
            responses.add(FavoriteResponse.from(favorite,favorite.getBusiness()));
        }

        return new FavoritePageResponse(
                responses, page, size,
                favorites.getTotalElements(),
                favorites.getTotalPages(),
                favorites.isFirst(),
                favorites.isLast()
        );
    }

    //Post; 사용자가 원하는 업체 즐겨찾기 추가
    @Transactional
    public void addFavorite(Long businessId, Principal principal){
        Long userId = toUserId(principal);

        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.UNAUTHORIZED,
                                "사용자를 찾을 수 없습니다."
                        )
                );

        Business business = businessRepository.findById(businessId).orElseThrow(
                ()-> new ResponseStatusException(HttpStatus.NOT_FOUND, "해당 업체를 찾을 수 없습니다.")
        );
        if(favoriteRepository.existsByBusiness_IdAndUser_Id(businessId,userId)){
            throw new ResponseStatusException(HttpStatus.CONFLICT,"이미 즐겨찾기 추가된 업체입니다.");
        }

        favoriteRepository.save(new Favorite(user, business));
    }

    //Delete; 사용자가 지정한 업체 즐겨찾기 제거
    @Transactional
    public void deleteFavorite(Long businessId, Principal principal){
        favoriteRepository.deleteByUser_IdAndBusiness_Id(toUserId(principal),businessId);
    }


    //userId로 변환하기
    private Long toUserId(Principal principal){
        if (principal == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "로그인이 필요합니다.");
        }

        String email = principal.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.UNAUTHORIZED,"로그인 사용자 정보를 찾을 수 없습니다.")
                );

        return user.getId();
    }
}
