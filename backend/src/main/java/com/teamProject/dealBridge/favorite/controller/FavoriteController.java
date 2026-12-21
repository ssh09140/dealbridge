package com.teamProject.dealBridge.favorite.controller;

import com.teamProject.dealBridge.favorite.dto.FavoritePageResponse;
import com.teamProject.dealBridge.favorite.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/favorites")
@RequiredArgsConstructor
public class FavoriteController {
    private final FavoriteService favoriteService;

    @GetMapping
    public ResponseEntity<FavoritePageResponse> getFavorites(
            Principal principal,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "recent") String sort
    ){
        return ResponseEntity.ok(favoriteService.getFavorites(principal, page, size, sort));
    }

    @PostMapping("/{businessId}")
    @ResponseStatus(HttpStatus.CREATED)
    public void addFavorite(Principal principal, @PathVariable Long businessId){
        favoriteService.addFavorite(businessId, principal);
    }

    @DeleteMapping("/{businessId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteFavorite(Principal principal, @PathVariable Long businessId){
        favoriteService.deleteFavorite(businessId, principal);
    }
}
